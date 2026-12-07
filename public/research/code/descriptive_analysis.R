# Reproducible descriptive analysis
# Illustrative demonstration data

values <- c(2, 4, 6, 8, 10)

results <- data.frame(
  sample_size = length(values),
  mean = mean(values),
  median = median(values),
  sample_variance = var(values),
  sample_standard_deviation = sd(values),
  minimum = min(values),
  maximum = max(values)
)

stopifnot(mean(values) == 6)
stopifnot(var(values) == 10)

print(results)

dir.create(
  "public/research/outputs",
  recursive = TRUE,
  showWarnings = FALSE
)

write.csv(
  results,
  "public/research/outputs/descriptive-results-r.csv",
  row.names = FALSE
)
