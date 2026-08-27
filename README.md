# Global Mosquito Data Repository

This repository collects mosquito trapping records contributed as Excel or CSV
files and combines them into one dataset that can be used directly in R.

Contributors continue to enter data using the standard spreadsheet template.
When a file is added to the correct folder, the repository automatically rebuilds
the combined dataset.

## For data contributors

### 1. Use the standard template

Do not rename or remove the template columns. Additional rows can be added as
needed; column order does not affect compilation.

The current template columns are:

```text
record_id
trap_method
location_name
country
province
city
postal_code
trap_id
latitude
longitude
altitude_m
trap_type
land_use
land_use_detail
trap_comments
sampling_id
start_date
start_time
end_date
end_time
trap_status
sampling_comments
trapping_effort
total_eggs
species
individual_count
lifestage
female_count_fed
female_count_unfed
male_count
identification_method
institution
classification_comments
```

The repository accepts:

- Excel workbooks (`.xlsx`)
- CSV files (`.csv`)

For Excel files, place the data in a worksheet named `records`. If there is no
worksheet with that name, the system reads the first worksheet.

### 2. Choose the correct folder

Files must be stored using this structure:

```text
data/<ISO3 country code>/<institution>/<filename>
```

Examples:

```text
data/ESP/ISGlobal/barcelona_2023.xlsx
data/FRA/InstitutPasteur/paris-surveillance.csv
data/ITA/UniversityOfRome/rome.xlsx
```

Use the three-letter ISO country code, such as:

- `ESP` — Spain
- `FRA` — France
- `ITA` — Italy
- `DEU` — Germany
- `GBR` — United Kingdom

Use the same institution folder name for every submission from that institution.
For example, do not alternate between `ISGlobal`, `IS_Global`, and `isglobal`.

There is currently no required filename convention. However, do not rename an
accepted file because its filename contributes to the generated global record ID.

### 3. Enter counts consistently

#### Mosquitoes caught

Enter the scientific name and count:

```text
trap_status: Good
species: Aedes albopictus
individual_count: 2
```

Use multiple rows with the same `sampling_id` when one sample contains multiple
species. Each row must have a different `record_id`.

#### No mosquitoes caught

When the trap worked normally but caught no mosquitoes:

```text
trap_status: Good
species: blank
individual_count: 0
```

There is no separate `zero_catch` column in the current template. A successful
trap with `individual_count` equal to `0` provides this information.

#### Trap failure

When the trap did not produce a valid sample:

```text
trap_status: Trap found open - no sample
species: blank
individual_count: blank
```

Do not enter `0` for a trap failure. Zero means the trap operated successfully and
no mosquitoes were caught; a blank count means that a valid count is unavailable.

### 4. Enter sex and female feeding status consistently

- `female_count_fed` is the number of blood-fed females.
- `female_count_unfed` is the number of unfed females.
- `male_count` is the number of males.
- Leave a field blank when feeding status was not recorded.
- Enter `0` when feeding status was assessed and none were found.

For adult records where every mosquito was classified by sex and every female
was classified by feeding status, the counts should satisfy:

```text
individual_count = female_count_fed + female_count_unfed + male_count
```

### 5. Upload the file

1. Open the appropriate country and institution folder on GitHub.
2. Select **Add file**, then **Upload files**.
3. Add the completed `.xlsx` or `.csv` file.
4. Add a short description of the submission.
5. Commit the upload.

The automatic workflow will then validate and combine all submitted files.

## Combined dataset

The automatically generated dataset is:

```text
compiled/mosquito_records.csv
```

The original submission columns are retained. The system also adds:

- `source_country_code` — ISO3 folder containing the submission
- `source_institution` — institution folder containing the submission
- `source_file` — path of the original file
- `global_record_id` — identifier generated from the source and original record ID

If the spreadsheet's `institution` field is blank, it is populated using the
institution folder name.

## Using the dataset in R

For a public repository:

```r
library(readr)

mosquito_data <- read_csv(
  "https://raw.githubusercontent.com/OWNER/REPOSITORY/main/compiled/mosquito_records.csv"
)
```

Replace `OWNER` and `REPOSITORY` with the GitHub owner and repository name.

To inspect the data:

```r
View(mosquito_data)
dplyr::glimpse(mosquito_data)
```

To select records from Spain:

```r
library(dplyr)

spain_data <- mosquito_data |>
  filter(source_country_code == "ESP")
```

To calculate mosquito totals by species:

```r
species_totals <- mosquito_data |>
  filter(!is.na(species), species != "") |>
  group_by(species) |>
  summarise(
    total = sum(individual_count, na.rm = TRUE),
    .groups = "drop"
  )
```

For a private repository, the raw GitHub URL will require authentication. An
alternative is to clone the repository and read the local file:

```r
mosquito_data <- read_csv("compiled/mosquito_records.csv")
```

## Running the compilation locally

Install the required packages once:

```r
install.packages(c("dplyr", "purrr", "readr", "readxl", "stringr"))
```

From the root of the repository, run:

```r
source("scripts/collate_data.R")
```

Or run from a terminal:

```bash
Rscript scripts/collate_data.R
```

The script reads every `.xlsx` and `.csv` file under `data/` and writes the
combined result to `compiled/mosquito_records.csv`.

## Troubleshooting

### File is rejected because of its location

Confirm that the path includes both an ISO3 country folder and an institution
folder:

```text
data/ESP/ISGlobal/example.xlsx
```

Files directly inside `data/` or `data/ESP/` are not accepted.

### Required columns are missing

Use the standard template and do not rename its headers. The minimum required
columns are:

```text
record_id
sampling_id
country
latitude
longitude
trap_status
individual_count
```

### Excel worksheet is not detected

Rename the data worksheet to `records`, or make it the first worksheet in the
workbook.

### Coordinates use decimal commas

The compilation script accepts decimal commas such as `41,424387` and converts
them to numeric decimal-point values in the combined dataset.

### The automatic workflow failed

Open the repository's **Actions** tab, select the failed run, and read the error
shown under **Combine Excel and CSV submissions**. Correct the source file and
commit it again.

## Repository layout

```text
repository/
├── .github/
│   └── workflows/
│       └── collate-data.yml
├── scripts/
│   └── collate_data.R
├── data/
│   └── <ISO3>/
│       └── <institution>/
│           ├── submission.xlsx
│           └── submission.csv
└── compiled/
    └── mosquito_records.csv
```

## Data corrections

To correct an existing submission, edit or replace the original file while
retaining its path and filename. The combined dataset will be rebuilt from all
source files. Do not edit `compiled/mosquito_records.csv` manually because those
changes will be overwritten during the next build.
