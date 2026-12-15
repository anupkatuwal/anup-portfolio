# Data Analysis Project (Python)

End-to-end analysis: raw data → clean data → answers to business questions.

## Workflow (each step is a section in the notebook)

| # | Step | Question it answers | Output |
|---|------|---------------------|--------|
| 1 | **Load** | What does the raw data look like? (rows, columns, types) | `df_raw` |
| 2 | **Understand** | What does each column mean? What's one row? | data dictionary |
| 3 | **Business questions** | What are we trying to decide? | 5–8 written questions |
| 4 | **Clean** | Missing values, duplicates, wrong types, typos, outliers | `data/processed/clean.csv` + cleaning log |
| 5 | **EDA** | Distributions, trends, relationships, segments | charts in `reports/figures/` |
| 6 | **KPIs** | The few numbers that summarize performance | KPI table |
| 7 | **Insights & recommendations** | So what? What should someone do? | written findings |

Rule: questions come **before** EDA. Without questions, EDA turns into random charts.

## Folders

```
data/raw/         original file — never edited by hand
data/processed/   cleaned output from the notebook
notebooks/        analysis.ipynb
reports/figures/  saved charts (PNG) for the README / portfolio
```

## Run

```bash
pip install -r requirements.txt
jupyter notebook notebooks/
```
