"""Independent HiGHS checks of the November board and exam examples.

Only teaching models and released reference solutions are used.
No personal submissions or assessment records are read.
"""
import itertools
import json
from pathlib import Path

import numpy as np
from scipy.optimize import linprog

ROOT = Path(__file__).resolve().parents[1]


def near(actual, expected, atol=1e-7):
    np.testing.assert_allclose(actual, expected, atol=atol, rtol=1e-8)


def solve(c, A=None, b=None, E=None, d=None):
    result = linprog(c, A_ub=A, b_ub=b, A_eq=E, b_eq=d,
                     bounds=(0, None), method="highs")
    assert result.success, result.message
    return result


# Enumerate all six bases independently of the authored tableaux.
A = np.array([[1, 2, 1, 0], [4, 3, 0, 1]], dtype=float)
solutions = []
for ids in itertools.combinations(range(4), 2):
    assert abs(np.linalg.det(A[:, ids])) > 1e-8
    x = np.zeros(4)
    x[list(ids)] = np.linalg.solve(A[:, ids], [40, 120])
    near(A @ x, [40, 120])
    solutions.append(x)
assert sum(np.all(x >= -1e-8) for x in solutions) == 4
near(solutions[0], [24, 8, 0, 0])
near(solutions[2], [40, 0, 0, -40])

for c, a, b, x, value in [
    ([-40, -50, -30], [[1, 2, 1.2], [4, 3, 2]], [40, 120], [24, 8, 0], 1360),
    ([-300, -500], [[1, 0], [0, 2], [3, 2]], [4, 12, 18], [2, 6], 3600),
    ([-4, -5], [[1, 2], [1, 1], [1, 0]], [10, 6, 4], [2, 4], 28),
]:
    r = solve(c, a, b)
    near(r.x, x)
    near(-r.fun, value)

r = solve([2, 4], [[-1, 0], [0, -1], [-1, 2]], [-3, -1, 6], [[1, 1]], [10])
near(r.x, [9, 1])
near(r.fun, 22)

# Independently sweep the pastry value function, including both sides of corners.
def cake_value(hours):
    if hours <= 6:
        return 1.5 * hours
    if hours <= 9:
        return hours + 3
    return 12


for hours in sorted(set(np.linspace(0, 20, 161)) | {6-1e-4, 6+1e-4, 9-1e-4, 9+1e-4, 12-1e-4, 12+1e-4}):
    r = solve([-3, -1], [[1, 1], [2, 1], [1, 0]], [6, hours, 3])
    near(-r.fun, cake_value(hours))
near(cake_value(8)-cake_value(4), 5)

for profit in [2, 2.1, 3, 100]:
    r = solve([-profit, -1], [[1, 1], [2, 1], [1, 0]], [6, 8, 3])
    near(-r.fun, 3*profit+2)
for profit in [0, .1, 1, 1.5]:
    r = solve([-3, -profit], [[1, 1], [2, 1], [1, 0]], [6, 8, 3])
    near(-r.fun, 9+2*profit)
for hours in [5, 5.1, 6, 100]:
    near(-solve([-3, -1], [[1, 1], [2, 1], [1, 0]], [hours, 8, 3]).fun, 11)
for hours in [6, 6.1, 8, 9]:
    near(-solve([-3, -1], [[1, 1], [2, 1], [1, 0]], [6, hours, 3]).fun, hours+3)

# Current transportation model: source capacities, usable deliveries and retention.
cost = np.array([8, 17, 15, 12, 9, 16, 18, 14, 7])
rows = np.array([
    [1, 1, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 1.2, 1.2, 1.2, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 1, 1, 1],
    [-.95, 0, 0, -1, 0, 0, -1, 0, 0],
    [0, -1, 0, 0, -1, 0, 0, -1, 0],
    [0, 0, -1, 0, 0, -1, 0, 0, -1],
])
rhs = np.array([300, 200, 200, -150, -250, -180], dtype=float)
r = solve(cost, rows, rhs)
near(r.x, [3000/19, 190/3, 0, 0, 500/3, 0, 0, 20, 180])
near(r.fun, 306650/57)
near(r.ineqlin.marginals, [0, -20/3, -3, -160/19, -17, -10])
for row, values, shadow in [(0, [250, 300, 500], 0), (1, [110, 200, 275], -20/3), (2, [181, 200, 260], -3), (3, [-1, -150, -224], -160/19), (4, [-187, -250, -328], -17), (5, [-117, -180, -199], -10)]:
    for value in values:
        trial = rhs.copy()
        trial[row] = value
        near(solve(cost, rows, trial).fun, r.fun+shadow*(value-rhs[row]))

# Quarterly model: L, S1..S4, D1..D4, C1..C4.
c = np.array([.04]+[.015]*4+[-.005]*4+[0]*4)
E, d = [], []
for i, bill in enumerate([10, 8, 5, 6]):
    row = np.zeros(13)
    row[1+i], row[5+i] = 1, -1
    if i == 0:
        row[0] = 1
    else:
        row[8+i] = 1
    E.append(row)
    d.append(bill)
for i, receipt in enumerate([5, 6, 4, 20]):
    row = np.zeros(13)
    row[9+i], row[0], row[1+i], row[5+i] = 1, 1.01 if i == 3 else .01, 1.015, -1.005
    E.append(row)
    d.append(receipt)
r = solve(c, E=E, d=d)
near(r.fun, .523438870415281)
near(r.x, [12.2466685, 0, .864564842, 0, 2.122466685, 2.2466685, 0, 0, 0, 7.135435158, 5, 3.877533315, 5.47656113])
near(np.array(E) @ r.x, d)
near(r.x[-1], 6-r.fun)

# Check that every published tableau is equivalent to its source system and
# that the reduced row represents the original objective at every point.
topics = {t['id']: t for s in json.loads((ROOT/'content/lectures.json').read_text()) for t in s['topics']}
models = {
    'simplex-tableau': ([[1, 2], [4, 3]], [40, 120], [40, 50]),
    'a7-three-products': ([[1, 2, 1.2], [4, 3, 2]], [40, 120], [40, 50, 30]),
    'a7-workshops': ([[1, 0], [0, 2], [3, 2]], [4, 12, 18], [300, 500]),
    'past-exam-max-simplex': ([[1, 2], [1, 1], [1, 0]], [10, 6, 4], [4, 5]),
    'tableau-from-a-basis': ([[1, 2], [3, 2], [0, 2]], [28, 50, 20], [40, 60]),
    'minimization': ([[1, 2, 2], [2, 1, 2], [2, 2, 1]], [20, 20, 20], [10, 12, 12]),
}
from fractions import Fraction
num = lambda v: float(Fraction(str(v).replace('\u2212', '-').rstrip('*')))
checked = 0
for id, (a, b, profits) in models.items():
    m, n = len(b), len(profits)
    A = np.column_stack([np.array(a), np.eye(m)])
    cost = np.array(profits+[0]*m)
    for tableau in topics[id]['tables']:
        rr = tableau['rows']
        if '-Z' not in rr[0][0] and '-W' not in rr[0][0]:
            continue
        # Course layout: first row is -Z and the reduced costs; then one row per basic variable.
        nums = np.array([[num(v) for v in row[1:]] for row in rr[1:]])
        basis = [int(row[0].split('_')[1].strip('{}\\()'))-1 for row in rr[1:]]
        reduced = np.array([num(v) for v in rr[0][2:]])
        z = -num(rr[0][1])
        B = A[:, basis]
        near(nums[:, 0], np.linalg.solve(B, b))
        near(nums[:, 1:], np.linalg.solve(B, A))
        near(reduced, cost-cost[basis] @ np.linalg.solve(B, A))
        near(z, cost[basis] @ np.linalg.solve(B, b))
        checked += 1
assert checked >= 20, checked
print(f'PASS: bases, {checked} published tableaux in the course layout, Homework 7, pastry sensitivity sweep, current transportation solution/dual prices and all quarterly cash balances.')
