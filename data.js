(function (root) {
  "use strict";
  // An entirely fictional, deliberately small data fixture.
  const rows = [
    {id:"D-001", region:"Coast", status:"completed", planned:60, actual:54},
    {id:"D-002", region:"Coast", status:"completed", planned:45, actual:53},
    {id:"D-003", region:"Coast", status:"completed", planned:90, actual:90},
    {id:"D-004", region:"Coast", status:"pending", planned:120, actual:null},
    {id:"D-005", region:"Valley", status:"completed", planned:60, actual:45},
    {id:"D-006", region:"Valley", status:"completed", planned:75, actual:81},
    {id:"D-007", region:"Valley", status:"completed", planned:90, actual:78},
    {id:"D-008", region:"Valley", status:"canceled", planned:50, actual:null},
    {id:"D-009", region:"Highland", status:"completed", planned:65, actual:59},
    {id:"D-010", region:"Highland", status:"completed", planned:52, actual:63},
    {id:"D-011", region:"Highland", status:"completed", planned:110, actual:101},
    {id:"D-012", region:"Highland", status:"pending", planned:70, actual:null}
  ];
  if (typeof module === "object" && module.exports) module.exports = rows;
  else root.DemoRows = rows;
})(typeof globalThis === "object" ? globalThis : this);
