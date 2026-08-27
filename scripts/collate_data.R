suppressPackageStartupMessages({
  library(dplyr)
  library(purrr)
  library(readr)
  library(readxl)
  library(stringr)
})

input_root <- "data"
output_dir <- "compiled"
output_file <- file.path(output_dir, "mosquito_records.csv")

clean_headers <- function(x) {
  x |>
    str_trim() |>
    str_to_lower() |>
    str_replace_all("[^a-z0-9]+", "_") |>
    str_replace_all("^_+|_+$", "")
}

as_decimal <- function(x) {
  value <- str_trim(as.character(x))
  value[value == ""] <- NA_character_
  suppressWarnings(as.numeric(str_replace_all(value, fixed(","), ".")))
}

normalise_date_column <- function(x) {
  if (inherits(x, "POSIXt") || inherits(x, "Date")) {
    return(format(x, "%Y-%m-%d"))
  }
  as.character(x)
}

normalise_time_column <- function(x) {
  if (inherits(x, "POSIXt")) {
    return(format(x, "%H:%M"))
  }
  as.character(x)
}

read_csv_flexible <- function(path) {
  first_line <- readLines(path, n = 1, warn = FALSE, encoding = "UTF-8")
  semicolons <- str_count(first_line, fixed(";"))
  commas <- str_count(first_line, fixed(","))
  delimiter <- if (semicolons > commas) ";" else ","
  decimal_mark <- if (delimiter == ";") "," else "."
  
  read_delim(
    path,
    delim = delimiter,
    locale = locale(decimal_mark = decimal_mark, encoding = "UTF-8"),
    show_col_types = FALSE,
    trim_ws = TRUE
  )
}

read_excel_flexible <- function(path) {
  available_sheets <- excel_sheets(path)
  selected_sheet <- if ("records" %in% available_sheets) {
    "records"
  } else {
    available_sheets[[1]]
  }
  read_excel(path, sheet = selected_sheet)
}

read_submission <- function(path) {
  relative_path <- str_remove(str_replace_all(path, "\\\\", "/"), "^data/")
  path_parts <- str_split(relative_path, fixed("/"))[[1]]
  
  if (length(path_parts) < 3) {
    stop(
      "File must be inside data/<country_code>/<institution>/: ",
      path
    )
  }
  
  country_code <- path_parts[[1]]
  institution_folder <- path_parts[[2]]
  extension <- str_to_lower(tools::file_ext(path))
  
  submission <- switch(
    extension,
    csv = read_csv_flexible(path),
    xlsx = read_excel_flexible(path),
    stop("Unsupported file type: ", path)
  )
  
  names(submission) <- clean_headers(names(submission))
  
  required_columns <- c(
    "record_id", "sampling_id", "country", "latitude", "longitude",
    "trap_status", "individual_count"
  )
  missing_columns <- setdiff(required_columns, names(submission))
  
  if (length(missing_columns) > 0) {
    stop(
      "Missing required columns in ", path, ": ",
      paste(missing_columns, collapse = ", ")
    )
  }
  
  if ("start_date" %in% names(submission)) {
    submission$start_date <- normalise_date_column(submission$start_date)
  }
  if ("end_date" %in% names(submission)) {
    submission$end_date <- normalise_date_column(submission$end_date)
  }
  if ("start_time" %in% names(submission)) {
    submission$start_time <- normalise_time_column(submission$start_time)
  }
  if ("end_time" %in% names(submission)) {
    submission$end_time <- normalise_time_column(submission$end_time)
  }
  
  submission <- submission |>
    mutate(across(everything(), as.character))
  
  if (!"institution" %in% names(submission)) {
    submission$institution <- institution_folder
  } else {
    submission$institution <- if_else(
      is.na(submission$institution) | str_trim(submission$institution) == "",
      institution_folder,
      submission$institution
    )
  }
  
  file_stem <- tools::file_path_sans_ext(basename(path)) |>
    clean_headers()
  
  submission |>
    mutate(
      latitude = as_decimal(latitude),
      longitude = as_decimal(longitude),
      source_country_code = country_code,
      source_institution = institution_folder,
      source_file = relative_path,
      global_record_id = paste(
        country_code,
        institution_folder,
        file_stem,
        record_id,
        sep = "-"
      ),
      .before = 1
    )
}

if (!dir.exists(input_root)) {
  stop("The data directory does not exist.")
}

submission_files <- list.files(
  input_root,
  pattern = "\\.(csv|xlsx)$",
  recursive = TRUE,
  full.names = TRUE,
  ignore.case = TRUE
)
submission_files <- submission_files[!str_detect(basename(submission_files), "^~\\$")]

if (length(submission_files) == 0) {
  stop("No .xlsx or .csv files were found under data/.")
}

mosquito_records <- map_dfr(submission_files, read_submission) |>
  arrange(source_country_code, source_institution, sampling_id, record_id)

if (anyDuplicated(mosquito_records$global_record_id)) {
  stop("Duplicate global_record_id values were generated.")
}


feeding_error <- mosquito_records |>
  filter(
    !is.na(female_count),
    !is.na(female_count_fed),
    !is.na(female_count_unfed),
    as.numeric(female_count) !=
      as.numeric(female_count_fed) +
      as.numeric(female_count_unfed)
  )

if (nrow(feeding_error) > 0) {
  stop(
    nrow(feeding_error),
    " record(s) have female_count different from ",
    "female_count_fed + female_count_unfed."
  )
}

dir.create(output_dir, recursive = TRUE, showWarnings = FALSE)
write_csv(mosquito_records, output_file, na = "")

message(
  "Combined ", length(submission_files), " file(s) into ",
  nrow(mosquito_records), " records: ", output_file
)
