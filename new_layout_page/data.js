async function fetchJsonPromise(json_path) {
  const response = await fetch(json_path);
  return await response.json();
}

function filterBasedOnType(fund_data_array, user_selected_type) {
  return fund_data_array.filter((row) => row.fund_type === user_selected_type);
}

function filterBasedOnDate(fund_data_array, user_selected_date) {
  if (user_selected_date === "all") {
    return fund_data_array;
  } else if (user_selected_date === "ytd") {
    const max_date_array = getMaxDate(fund_data_array, "report_date");
    const max_date = new Date(max_date_array.report_date);
    const start_of_year_date = new Date(max_date.getFullYear(), 0, 1);
    const start_of_year_unix = start_of_year_date.getTime();

    return fund_data_array.filter(
      (row) => Date.parse(row.report_date) >= start_of_year_unix,
    );
  } else {
    const max_date_array = getMaxDate(fund_data_array, "report_date");
    const max_date = new Date(max_date_array.report_date);
    const start_date = new Date(max_date);
    start_date.setFullYear(
      start_date.getFullYear() - parseInt(user_selected_date),
    );
    const start_date_unix = start_date.getTime();

    return fund_data_array.filter(
      (row) => Date.parse(row.report_date) >= start_date_unix,
    );
  }
}

function getMaxDate(fund_data_array, date_column) {
  var max;
  for (var i = 0; i < fund_data_array.length; i++) {
    if (
      max == null ||
      Date.parse(fund_data_array[i][date_column]) > Date.parse(max[date_column])
    )
      max = fund_data_array[i];
  }

  return max;
}

function retrieveLatestParticipantCount(fund_data_array, fund_managers) {
  const latest_count_of_participants = {};

  for (var i = 0; i < fund_managers.length; i++) {
    const manager = fund_managers[i].value;
    const data_by_manager = fund_data_array.filter(
      (row) => row.company_short === manager,
    );
    const max_date_array = getMaxDate(data_by_manager, "report_date");

    latest_count_of_participants[manager] =
      max_date_array.number_of_participants;
  }

  console.log(latest_count_of_participants);
}

async function main() {
  const dateSelect = document.getElementById("date-select");
  const typeSelect = document.getElementById("type-select");
  const managerSelect = document.getElementById("manager-select");

  const fund_data = await fetchJsonPromise("../data/combined_results.json");

  function update() {
    let filtered = fund_data;

    // apply filters in a consistent order
    filtered = filterBasedOnType(filtered, typeSelect.value);
    filtered = filterBasedOnDate(filtered, dateSelect.value);

    // estimate values for the tables
    retrieveLatestParticipantCount(filtered, managerSelect.options);
  }

  // initial render
  update();

  // re-run whenever any input changes
  dateSelect.addEventListener("change", update);
  typeSelect.addEventListener("change", update);
}

main();
