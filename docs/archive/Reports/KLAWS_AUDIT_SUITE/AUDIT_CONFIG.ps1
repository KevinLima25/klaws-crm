$AuditConfig = @{
  ProjectRoot = "C:\KLAWS"
  CrmRoot = "C:\KLAWS\crm"
  ResultsRoot = "C:\KLAWS\audit-results"
  ExcludedDirectories = @(
    "node_modules",
    ".next",
    "dist",
    "coverage",
    ".git",
    "KLAWS_ALL_REMAINING_RELEASES",
    "release_007_1_communication_implementation",
    "release_008_1A_customer_database_domain",
    "release_008_1B_customer_backend_integration",
    "release_008_1C_customer_frontend_tests_execution",
    "release_009_1A_employee_database_security",
    "release_009_1B_employee_backend_authentication",
    "release_009_1C_employee_frontend_tests_execution"
  )
}
