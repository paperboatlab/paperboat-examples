# summary.py: Stats, homework 2. Does sleep predict coffee? The class survey (survey.csv): means,
# Pearson's r and a least-squares line, standard library only. `python3 summary.py --json` prints the results as JSON.
import csv, json, statistics, sys

with open("survey.csv") as f:
    rows = list(csv.DictReader(f))
sleep = [float(r["sleep_h"]) for r in rows]
cups = [float(r["coffee_cups"]) for r in rows]

r = statistics.correlation(sleep, cups)
fit = statistics.linear_regression(sleep, cups)
summary = {"n": len(rows), "mean_sleep": round(statistics.mean(sleep), 3), "mean_cups": round(statistics.mean(cups), 3),
           "r": round(r, 4), "slope": round(fit.slope, 4), "intercept": round(fit.intercept, 4)}

if "--json" in sys.argv:
    print(json.dumps(summary))
else:
    print(f"{summary['n']} students: {summary['mean_sleep']} h of sleep, {summary['mean_cups']} cups on average")
    print(f"r = {r:.3f}: one more hour of sleep, {-fit.slope:.2f} fewer cups")
