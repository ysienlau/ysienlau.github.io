// Challenge 5: fetch counts of musical instruments at the Met by period,
// then draw them using the chart spec in met_instruments.json.

(() => {
  const SPEC_URL = "https://raw.githubusercontent.com/ysienlau/ysienlau.github.io/refs/heads/main/pp434/week5/met_instruments.json";
  const BASE = "https://collectionapi.metmuseum.org/public/collection/v1.1/search";
  const DEPARTMENT = 18; // 18 = Musical Instruments
  const PERIODS = [
    ["Before 1500", -5000, 1499], ["1500s", 1500, 1599], ["1600s", 1600, 1699],
    ["1700s", 1700, 1799], ["1800s", 1800, 1899], ["1900s", 1900, 1999], ["2000s", 2000, 2030]
  ];

  const pause = ms => new Promise(r => setTimeout(r, ms));

  // Ask the API how many objects fall in one date range (retries up to 3 times)
  async function count(a, b) {
    const url = `${BASE}?departmentId=${DEPARTMENT}&dateBegin=${a}&dateEnd=${b}&limit=1`;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const r = await fetch(url);
        if (r.ok) return (await r.json()).total ?? 0;
      } catch (e) {}
      await pause(1000 * (attempt + 1));
    }
    return null;
  }

  // Get counts for every period, reusing a cached copy within the session
  async function load() {
    const cached = sessionStorage.getItem("instrumentCounts");
    if (cached) return JSON.parse(cached);
    const rows = [];
    for (const [label, a, b] of PERIODS) {
      const n = await count(a, b);
      if (n !== null) rows.push({ period: label, objects: n });
      await pause(300);
    }
    if (rows.length === PERIODS.length) {
      sessionStorage.setItem("instrumentCounts", JSON.stringify(rows));
    }
    return rows;
  }

  // Load the chart spec and the data together, then put the data into the spec
  Promise.all([fetch(SPEC_URL).then(r => r.json()), load()])
    .then(([spec, rows]) => {
      spec.data = { values: rows };
      return vegaEmbed("#Location10", spec);
    })
    .catch(console.error);
})();
