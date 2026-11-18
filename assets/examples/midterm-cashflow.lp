Minimize
 netcost: 0.04 L + 0.015 S1 + 0.015 S2 + 0.015 S3 + 0.015 S4
        - 0.005 D1 - 0.005 D2 - 0.005 D3 - 0.005 D4

Subject To
 startQ1: L + S1 - D1 = 10
 startQ2: C1 + S2 - D2 = 8
 startQ3: C2 + S3 - D3 = 5
 startQ4: C3 + S4 - D4 = 6
 endQ1: C1 + 0.01 L + 1.015 S1 - 1.005 D1 = 5
 endQ2: C2 + 0.01 L + 1.015 S2 - 1.005 D2 = 6
 endQ3: C3 + 0.01 L + 1.015 S3 - 1.005 D3 = 4
 endQ4: C4 + 1.01 L + 1.015 S4 - 1.005 D4 = 20

Bounds
 L >= 0
 S1 >= 0
 S2 >= 0
 S3 >= 0
 S4 >= 0
 D1 >= 0
 D2 >= 0
 D3 >= 0
 D4 >= 0
 C1 >= 0
 C2 >= 0
 C3 >= 0
 C4 >= 0

End
