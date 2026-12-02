"""Independent checks of the "correctness of the simplex method" board notes.

Recomputes every pottery basis, both board coordinate pictures, the
reduced costs used by the optimality theorem, the canonical tableau and
the three companion practice models. It also checks that the published
reader data states the same numbers. Only teaching models are used.
"""
import itertools
import json
import re
from fractions import Fraction as F
from pathlib import Path

import numpy as np
from scipy.optimize import linprog

ROOT = Path(__file__).resolve().parents[1]
lectures = json.loads((ROOT / "content/lectures.json").read_text())
practice = json.loads((ROOT / "content/practice.json").read_text())
topics = {t["id"]: t for s in lectures for t in s["topics"]}
exercises = {e["id"]: e for e in practice["exercises"]}


def inv2(m):
    (a, b), (c, d) = m
    det = a * d - b * c
    assert det != 0
    return [[d / det, -b / det], [-c / det, a / det]]


def mul(m, v):
    return [sum(m[i][k] * v[k] for k in range(len(v))) for i in range(len(m))]


def row_times(y, m):
    return [sum(y[i] * m[i][j] for i in range(len(y))) for j in range(len(m[0]))]


def bases(A, b, c):
    """Exact basic solutions and reduced costs for every column pair."""
    n = len(A[0])
    out = {}
    for ids in itertools.combinations(range(n), 2):
        B = [[F(A[r][j]) for j in ids] for r in range(2)]
        Binv = inv2(B)
        xb = mul(Binv, [F(v) for v in b])
        x = [F(0)] * n
        for k, j in enumerate(ids):
            x[j] = xb[k]
        y = row_times([F(c[j]) for j in ids], Binv)
        reduced = [F(c[j]) - sum(y[r] * A[r][j] for r in range(2)) for j in range(n)]
        z = sum(F(c[j]) * x[j] for j in range(n))
        out[tuple(j + 1 for j in ids)] = dict(x=x, reduced=reduced, z=z,
                                               feasible=all(v >= 0 for v in x), y=y, Binv=Binv)
    return out


# Pottery in standard form, max 40x1 + 50x2 (labor row first, clay row second).
A = [[1, 2, 1, 0], [4, 3, 0, 1]]
b = [40, 120]
c = [40, 50, 0, 0]
pot = bases(A, b, c)
labels = {(3, 4): "O", (2, 4): "A", (1, 2): "B", (1, 3): "C", (1, 4): "D", (2, 3): "E"}
expected = {
    "O": ([0, 0, 40, 120], 0, True),
    "A": ([0, 20, 0, 60], 1000, True),
    "B": ([24, 8, 0, 0], 1360, True),
    "C": ([30, 0, 10, 0], 1200, True),
    "D": ([40, 0, 0, -40], 1600, False),
    "E": ([0, 40, -40, 0], 2000, False),
}
for ids, name in labels.items():
    x, z, feasible = expected[name]
    got = pot[ids]
    assert got["x"] == x, (name, got["x"])
    assert got["z"] == z and got["feasible"] == feasible, name
    # Every basic solution satisfies both equations exactly.
    assert all(sum(A[r][j] * got["x"][j] for j in range(4)) == b[r] for r in range(2))

# The (x2, x3) picture: x1 and x4 written through x2, x3, and the profit Z.
for x2 in range(0, 45, 5):
    for x3 in range(-40, 45, 5):
        x1 = 40 - 2 * x2 - x3
        x4 = -40 + 5 * x2 + 4 * x3
        assert x1 + 2 * x2 + x3 == 40 and 4 * x1 + 3 * x2 + x4 == 120
        assert 40 * x1 + 50 * x2 == 1600 - 30 * x2 - 40 * x3
# Iso-profit line Z = 1200 meets x3 = 0 at x2 = 40/3 and passes through C (0, 10).
assert F(1600 - 1200, 30) == F(40, 3) and 1600 - 40 * 10 == 1200
# 3-D picture: the Z = 1600 line on the floor x3 = 0 meets the mug axis at 32.
assert F(1600, 50) == 32 and 4 * 40 + 3 * 0 > 120

# Reduced costs: optimal at B only among feasible bases; D and E are infeasible
# although their reduced costs are also nonpositive.
assert pot[(1, 2)]["reduced"] == [0, 0, -16, -6]
assert pot[(1, 2)]["y"] == [16, 6]
assert pot[(1, 3)]["reduced"] == [0, 20, 0, -10]
assert pot[(2, 4)]["reduced"] == [15, 0, -25, 0]
assert pot[(3, 4)]["reduced"] == [40, 50, 0, 0]
assert pot[(1, 4)]["reduced"] == [0, -30, -40, 0]
assert pot[(2, 3)]["reduced"] == [F(-80, 3), 0, 0, F(-50, 3)]
certified = [ids for ids, r in pot.items() if r["feasible"] and all(v <= 0 for v in r["reduced"])]
assert certified == [(1, 2)]
assert pot[(1, 2)]["Binv"] == [[F(-3, 5), F(2, 5)], [F(4, 5), F(-1, 5)]]

# HiGHS agrees on the optimum.
r = linprog([-40, -50], A_ub=[[1, 2], [4, 3]], b_ub=b, bounds=(0, None), method="highs")
assert r.success
np.testing.assert_allclose(r.x, [24, 8], atol=1e-9)
assert abs(-r.fun - 1360) < 1e-9

# Practice 1: max 3x1 + 2x2, x1 + x2 <= 4, x1 + 3x2 <= 6.
small = bases([[1, 1, 1, 0], [1, 3, 0, 1]], [4, 6], [3, 2, 0, 0])
want = {(1, 2): ([3, 1, 0, 0], 11, True), (1, 3): ([6, 0, -2, 0], 18, False),
        (1, 4): ([4, 0, 0, 2], 12, True), (2, 3): ([0, 2, 2, 0], 4, True),
        (2, 4): ([0, 4, 0, -6], 8, False), (3, 4): ([0, 0, 4, 6], 0, True)}
for ids, (x, z, feasible) in want.items():
    assert small[ids]["x"] == x and small[ids]["z"] == z and small[ids]["feasible"] == feasible, ids
assert small[(1, 4)]["reduced"] == [0, -1, -3, 0]
assert small[(1, 2)]["reduced"] == [0, 0, F(-7, 2), F(1, 2)]
assert [ids for ids, s in small.items() if s["feasible"] and all(v <= 0 for v in s["reduced"])] == [(1, 4)]
r = linprog([-3, -2], A_ub=[[1, 1], [1, 3]], b_ub=[4, 6], bounds=(0, None), method="highs")
np.testing.assert_allclose(r.x, [4, 0], atol=1e-9)
assert abs(-r.fun - 12) < 1e-9

# Practice 3: canonical tableau of basis A = [A2 A4] built directly from B^-1.
Ainv = pot[(2, 4)]["Binv"]
assert Ainv == [[F(1, 2), 0], [F(-3, 2), 1]]
rows = [row_times(Ainv[i], [[F(v) for v in A[0]], [F(v) for v in A[1]]]) for i in range(2)]
assert rows == [[F(1, 2), 1, F(1, 2), 0], [F(5, 2), 0, F(-3, 2), 1]]
assert mul(Ainv, b) == [20, 60]
assert min(F(20) / F(1, 2), F(60) / F(5, 2)) == 24

# The reader states the same numbers.
text = json.dumps([topics[i] for i in ("bases-as-points", "optimality-theorem", "canonical-tableau")],
                  ensure_ascii=False)
for needle in ["1600-30x_2-40x_3", "-40+5x_2+4x_3", "40/3", "-16", "-30", "-40", "1360", "2000"]:
    assert needle in text, needle
table = topics["bases-as-points"]["tables"][0]
assert len(table["rows"]) == 6
for row in table["rows"]:
    name = re.sub(r"[^A-E O]", "", row[0]).strip()[0]
    x, z, feasible = expected[name]
    assert row[3].startswith("Yes" if feasible else "No"), name
    assert str(z) in row[4].replace(",", ""), name
for eid in ("board-bases-small-lp", "board-optimality-check", "board-canonical-tableau"):
    assert exercises[eid]["topicIds"] and len(exercises[eid]["hints"]) == 3, eid

print("PASS: six pottery bases and both board pictures, reduced costs, optimality "
      "certificate, canonical tableau and three companion practice models.")
