// ==UserScript==
// @name         Anestesia
// @namespace    anestesia-med
// @version      1.5.1
// @description  Anestesia
// @match        https://apps.sbahq.org/sgap/anestesia.php
// @downloadURL  https://raw.githubusercontent.com/anestesiador-med/formu/refs/heads/main/main.user.js
// @updateURL    https://raw.githubusercontent.com/anestesiador-med/formu/refs/heads/main/main.user.js
// @grant        GM_setValue
// @grant        GM_getValue
// ==/UserScript==

(function () {
  "use strict";

  function pickChoice(choices) {
    var rand = Math.floor(Math.random() * 100);
    var choice = -1;

    for (var i = 0; i < choices.length; i++) {
      if (i === 0) {
        var min = 0;
      } else {
        min = 0;

        for (var i2 = 0; i2 < i; i2++) {
          min += choices[i2][0];
        }

        min++;
      }

      if (i === 0) {
        var max = choices[i][0];
      } else {
        max = 0;

        for (var i2 = 0; i2 < i + 1; i2++) {
          max += choices[i2][0];
        }
      }

      if (rand >= min && rand <= max) {
        choice = i;

        break;
      }
    }

    return choices[choice];
  }

  function splitRange(start, end) {
    const length = end - start;
    const step = length / 3;

    return [
      [start, start + step],
      [start + step, start + step * 2],
      [start + step * 2, end],
    ];
  }

  function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min) + min);
  }

  function pickDuration(min, max, surgical_scale) {
    const split_range = splitRange(min, max);

    if (surgical_scale == "142") {
      return getRandomInt(split_range[0][0], split_range[0][1]).toString();
    }

    if (surgical_scale == "143") {
      return getRandomInt(split_range[1][0], split_range[1][1]).toString();
    }

    if (surgical_scale == "144") {
      return getRandomInt(split_range[2][0], split_range[2][1]).toString();
    }
  }

  var form = {
    frmhora: null,
    frmhosp: "7763",
    frmduracao: null,
    frmidade: null,
    frmsexo: null,
    frmvisita: null,
    frmasa: null,
    frmmorb: null,
    frmregint: null,
    frmregat: null,
    frmespec: null,
    frmporte: null,
    frmtipo: null,
    frmtec: null,
  };

  document.getElementById("frmdata").addEventListener("change", async () => {
    var records = (await GM_getValue("records", null)) || [];

    console.log(records);

    var date_element = document.getElementById("frmdata");
    var date = date_element.options[date_element.selectedIndex].text;

    var records_in_current_day = [];

    for (let record of records) {
      if (record.date == date) {
        records_in_current_day.push(record);
      }
    }

    if (records_in_current_day.length == 0) {
      form.frmhora = "154"; // 7h

      document.getElementById("frmhora").value = "154";
    } else {
      var allowed_initial_hour = 7.0;

      var highest_record = null;

      for (let record of records_in_current_day) {
        if (highest_record == null) {
          highest_record = record;
        } else {
          if (record.initial_hour > highest_record.initial_hour) {
            highest_record = record;
          }
        }
      }

      allowed_initial_hour =
        highest_record.initial_hour + highest_record.duration / 60;

      allowed_initial_hour = Math.ceil(allowed_initial_hour);

      const form_element = document.getElementById("frmhora");
      const text_to_select = allowed_initial_hour.toString() + ":00h";

      const option = [...form_element.options].find(
        (option) => option.textContent.trim() === text_to_select,
      );

      if (option) {
        form.frmhora = option.value;

        document.getElementById("frmhora").value = option.value;

        console.log(option.value);
      }
    }
  });

  const specialties = [
    [27, "127"], // Cirurgia Geral
    [15, "128"], // Cirurgia Ginecologica
    [10, "7648"], // Cirurgia Oncologica
    [2.5, "140"], // Cirurgia Plastica
    [12.5, "136"], // Cirurgia Toracica
    [2.5, "2225"], // Mastologia
    [0.5, "129"], // Neurocirurgia
    [12.5, "133"], // Ortopedia
    [2.5, "137"], // Urologia
    [5, "125"], // Cardiovascular
  ];

  const specialty = pickChoice(specialties)[1];

  form.frmespec = specialty;

  if (specialty == "127") {
    // Cirurgia Geral
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(30, 300, scale);
    form.frmidade = pickChoice([
      [80, "104"],
      [15, "105"],
      [5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [20, "111"],
      [70, "112"],
      [10, "113"],
    ])[1];
    form.frmtipo = pickChoice([
      [33, "7001"],
      [33, "7002"],
      [33, "7004"],
    ])[1];
  }

  if (specialty == "128") {
    // Cirurgia Ginecologica
    const scale = pickChoice([
      [40, "142"],
      [35, "143"],
      [25, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(60, 240, scale);
    form.frmidade = pickChoice([
      [90, "104"],
      [10, "105"],
    ])[1];
    form.frmasa = pickChoice([
      [40, "111"],
      [50, "112"],
      [10, "113"],
    ])[1];
    form.frmtipo = "7002";
  }

  if (specialty == "7648") {
    // Cirurgia Oncologica
    const scale = "144";

    form.frmporte = scale;
    form.frmduracao = getRandomInt(180, 300).toString();
    form.frmidade = pickChoice([
      [70, "104"],
      [25, "105"],
      [5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [70, "112"],
      [30, "113"],
    ])[1];
    form.frmtipo = "7004";
  }

  if (specialty == "140") {
    // Cirurgia Plastica
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(120, 400, scale);
    form.frmidade = "104";
    form.frmasa = pickChoice([
      [60, "111"],
      [40, "112"],
    ])[1];
    form.frmtipo = "7004";
  }

  if (specialty == "136") {
    // Cirurgia Toracica
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(45, 300, scale);
    form.frmidade = pickChoice([
      [80, "104"],
      [15, "105"],
      [5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [60, "112"],
      [40, "113"],
    ])[1];
    form.frmtipo = "7001";

    // Comorbidade Pulmonar
  }

  if (specialty == "2225") {
    // Mastologia
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(60, 300, scale);
    form.frmidade = pickChoice([
      [85, "104"],
      [12.5, "105"],
      [2.5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [20, "111"],
      [75, "112"],
      [5, "113"],
    ])[1];
    form.frmtipo = "7004";

    // So mulher
  }

  if (specialty == "129") {
    // Neurocirurgia
    const scale = 144;

    form.frmporte = scale;
    form.frmduracao = getRandomInt(180, 500).toString();
    form.frmidade = pickChoice([
      [85, "104"],
      [12.5, "105"],
      [2.5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [60, "112"],
      [40, "113"],
    ])[1];
    form.frmtipo = "7001";

    // Comorbidade Sistema Nervoso Central
  }

  if (specialty == "133") {
    // Ortopedia
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(45, 180, scale);
    form.frmidade = pickChoice([
      [75, "104"],
      [20, "105"],
      [5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [20, "111"],
      [70, "112"],
      [10, "113"],
    ])[1];
    form.frmtipo = "7004";
  }

  if (specialty == "137") {
    // Urologia
    const scale = pickChoice([
      [50, "142"],
      [30, "143"],
      [20, "144"],
    ])[1];

    form.frmporte = scale;
    form.frmduracao = pickDuration(45, 200, scale);
    form.frmidade = pickChoice([
      [80, "104"],
      [15, "105"],
      [5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [5, "111"],
      [70, "112"],
      [25, "113"],
    ])[1];
    form.frmtipo = "7004";
  }

  if (specialty == "125") {
    // Cardiovascular
    const scale = "144";

    form.frmporte = scale;
    form.frmduracao = getRandomInt(300, 500).toString();
    form.frmidade = pickChoice([
      [80, "104"],
      [17.5, "105"],
      [2.5, "106"],
    ])[1];
    form.frmasa = pickChoice([
      [30, "112"],
      [70, "113"],
    ])[1];
    form.frmtipo = "7001";
  }

  if (form.frmespec == "128" || form.frmespec == "2225") {
    form.frmsexo = "109";
  } else {
    form.frmsexo = pickChoice([
      [50, "108"],
      [50, "109"],
    ])[1];
  }

  form.frmvisita = pickChoice([
    [50, "1"],
    [50, "2"],
  ])[1];

  if (form.frmespec == "133" || form.frmespec == "2225") {
    form.frmregint = "119";
    form.frmregat = "121";
  } else if (
    form.frmespec == "128" ||
    form.frmespec == "140" ||
    form.frmespec == "125"
  ) {
    form.frmregint = "118";
    form.frmregat = "120";
  } else {
    form.frmregint = pickChoice([
      [50, "118"],
      [50, "119"],
    ])[1];

    if (form.frmregint == "118") {
      form.frmregat = "120";
    }

    if (form.frmregint == "119") {
      form.frmregat = "121";
    }
  }

  if (form.frmespec == "125") {
    form.frmmorb = ["172"];
  }

  if (form.frmespec == "129") {
    form.frmmorb = ["174"];
  }

  if (form.frmespec == "136") {
    form.frmmorb = ["173"];
  }

  function randomComorbidity() {
    const comorbidities = [
      "172",
      "173",
      "174",
      "175",
      "176",
      "177",
      "178",
      "179",
    ];

    var index = Math.floor(Math.random() * comorbidities.length);

    return comorbidities[index];
  }

  if (form.frmmorb == null) {
    if (form.frmasa == "111") {
      form.frmmorb = ["180"];
    }

    if (form.frmasa == "112") {
      form.frmmorb = [randomComorbidity()];
    }

    if (form.frmasa == "113") {
      form.frmmorb = [randomComorbidity()];
    }
  }

  if (form.frmtipo == "7001") {
    form.frmtec = ["7601"];
  }

  if (form.frmtipo == "7002") {
    form.frmtec = ["700"];
  }

  if (form.frmtipo == "7004") {
    form.frmtec = ["700", "7600"];
  }

  for (const [key, value] of Object.entries(form)) {
    var element = document.getElementById(key);

    if (key == "frmtec") {
      Array.from(element.options).forEach((option) => {
        option.selected = value.includes(option.value);
      });
    } else {
      element.value = value;
    }

    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  $(document).on("click", ".btn-gravar", async () => {
    var records = (await GM_getValue("records", null)) || [];

    var initial_hour_element = document.getElementById("frmhora");
    var raw_initial_hour =
      initial_hour_element.options[initial_hour_element.selectedIndex]
        .textContent;
    var initial_hour = Number(
      raw_initial_hour.substring(0, raw_initial_hour.indexOf(":")),
    );

    var date_element = document.getElementById("frmdata");
    var date = date_element.options[date_element.selectedIndex].textContent;

    records.push({
      date: date,
      initial_hour: initial_hour,
      duration: Number(document.getElementById("frmduracao").value),
    });

    console.log(records);

    GM_setValue("records", records);
  });
})();
