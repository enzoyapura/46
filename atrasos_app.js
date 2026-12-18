const CORTE_MAX_FECHA = "2026-11-29";
const KEY_ESTADO_ATRASOS = "contadora_atrasos_46_estado_v1";
const KEY_BRUMA_ATRASOS = "contadora_atrasos_46_bruma_v1";

let nombresMap = {};
let atrasosMap = {}; // id (1..46) -> jornadas sin asistir en turno mañana
let ultimaFechaManana = CORTE_MAX_FECHA;
let totalMananasProcesadas = 0;
let historialBrumaAtrasos = []; // [{ fecha, posiciones: [1..46] }]
let ventanaBruma = 2; // 2, 3 o 5
let vistaBruma = "cloud"; // "cloud" o "hbar"
let deferredInstallPrompt = null;

const ESTADO_PRECARGADO_29_11 = {
  "corteFecha": "2026-11-29",
  "atrasosMap": {
    "1": 4,
    "2": 4,
    "3": 2,
    "4": 2,
    "5": 11,
    "6": 9,
    "7": 1,
    "8": 8,
    "9": 3,
    "10": 1,
    "11": 12,
    "12": 15,
    "13": 4,
    "14": 7,
    "15": 14,
    "16": 1,
    "17": 12,
    "18": 2,
    "19": 10,
    "20": 2,
    "21": 16,
    "22": 0,
    "23": 13,
    "24": 5,
    "25": 3,
    "26": 25,
    "27": 7,
    "28": 17,
    "29": 6,
    "30": 0,
    "31": 12,
    "32": 5,
    "33": 0,
    "34": 1,
    "35": 33,
    "36": 0,
    "37": 0,
    "38": 1,
    "39": 1,
    "40": 3,
    "41": 8,
    "42": 28,
    "43": 6,
    "44": 0,
    "45": 7,
    "46": 10
  },
  "ultimaFechaManana": "2026-11-29",
  "totalMananasProcesadas": 200,
  "historialBrumaAtrasos": [
    {
      "fecha": "2025-01-05",
      "posiciones": [
        11,
        12,
        14,
        29,
        37,
        44
      ]
    },
    {
      "fecha": "2025-01-08",
      "posiciones": [
        9,
        13,
        16,
        20,
        24,
        46
      ]
    },
    {
      "fecha": "2025-01-12",
      "posiciones": [
        14,
        15,
        17,
        20,
        25,
        42
      ]
    },
    {
      "fecha": "2025-01-15",
      "posiciones": [
        11,
        14,
        23,
        28,
        31,
        35
      ]
    },
    {
      "fecha": "2025-01-19",
      "posiciones": [
        14,
        24,
        28,
        31,
        41,
        42
      ]
    },
    {
      "fecha": "2025-01-22",
      "posiciones": [
        12,
        18,
        20,
        24,
        26,
        37
      ]
    },
    {
      "fecha": "2025-01-26",
      "posiciones": [
        3,
        9,
        25,
        26,
        40,
        42
      ]
    },
    {
      "fecha": "2025-01-29",
      "posiciones": [
        2,
        8,
        10,
        20,
        32,
        40
      ]
    },
    {
      "fecha": "2025-02-02",
      "posiciones": [
        1,
        3,
        9,
        10,
        25,
        33
      ]
    },
    {
      "fecha": "2025-02-05",
      "posiciones": [
        3,
        21,
        27,
        31,
        40,
        43
      ]
    },
    {
      "fecha": "2025-02-09",
      "posiciones": [
        24,
        29,
        31,
        36,
        43,
        46
      ]
    },
    {
      "fecha": "2025-02-12",
      "posiciones": [
        4,
        22,
        24,
        32,
        38,
        40
      ]
    },
    {
      "fecha": "2025-02-16",
      "posiciones": [
        6,
        16,
        18,
        21,
        41,
        42
      ]
    },
    {
      "fecha": "2025-02-19",
      "posiciones": [
        20,
        22,
        30,
        35,
        38,
        46
      ]
    },
    {
      "fecha": "2025-02-23",
      "posiciones": [
        8,
        10,
        24,
        31,
        34,
        44
      ]
    },
    {
      "fecha": "2025-02-26",
      "posiciones": [
        11,
        16,
        31,
        35,
        42,
        46
      ]
    },
    {
      "fecha": "2025-03-02",
      "posiciones": [
        5,
        7,
        15,
        22,
        33,
        36
      ]
    },
    {
      "fecha": "2025-03-05",
      "posiciones": [
        10,
        18,
        24,
        28,
        36,
        46
      ]
    },
    {
      "fecha": "2025-03-09",
      "posiciones": [
        2,
        19,
        20,
        22,
        35,
        44
      ]
    },
    {
      "fecha": "2025-03-12",
      "posiciones": [
        5,
        11,
        12,
        18,
        32,
        33
      ]
    },
    {
      "fecha": "2025-03-16",
      "posiciones": [
        8,
        28,
        31,
        32,
        37,
        45
      ]
    },
    {
      "fecha": "2025-03-19",
      "posiciones": [
        10,
        14,
        24,
        29,
        35,
        37
      ]
    },
    {
      "fecha": "2025-03-23",
      "posiciones": [
        2,
        15,
        19,
        34,
        37,
        39
      ]
    },
    {
      "fecha": "2025-03-26",
      "posiciones": [
        4,
        10,
        29,
        31,
        40,
        46
      ]
    },
    {
      "fecha": "2025-03-30",
      "posiciones": [
        2,
        4,
        16,
        31,
        34,
        41
      ]
    },
    {
      "fecha": "2025-04-02",
      "posiciones": [
        9,
        13,
        20,
        21,
        25,
        45
      ]
    },
    {
      "fecha": "2025-04-06",
      "posiciones": [
        2,
        8,
        23,
        26,
        30,
        37
      ]
    },
    {
      "fecha": "2025-04-09",
      "posiciones": [
        6,
        13,
        27,
        39,
        40,
        41
      ]
    },
    {
      "fecha": "2025-04-13",
      "posiciones": [
        11,
        17,
        20,
        21,
        26,
        43
      ]
    },
    {
      "fecha": "2025-04-16",
      "posiciones": [
        4,
        7,
        30,
        31,
        37,
        42
      ]
    },
    {
      "fecha": "2025-04-20",
      "posiciones": [
        1,
        7,
        11,
        17,
        22,
        31
      ]
    },
    {
      "fecha": "2025-04-23",
      "posiciones": [
        6,
        8,
        22,
        26,
        43,
        46
      ]
    },
    {
      "fecha": "2025-04-27",
      "posiciones": [
        2,
        11,
        16,
        24,
        41,
        45
      ]
    },
    {
      "fecha": "2025-04-30",
      "posiciones": [
        5,
        9,
        14,
        15,
        44,
        45
      ]
    },
    {
      "fecha": "2025-05-04",
      "posiciones": [
        11,
        21,
        36,
        38,
        44,
        46
      ]
    },
    {
      "fecha": "2025-05-07",
      "posiciones": [
        1,
        15,
        29,
        32,
        40,
        46
      ]
    },
    {
      "fecha": "2025-05-11",
      "posiciones": [
        10,
        17,
        21,
        24,
        25,
        40
      ]
    },
    {
      "fecha": "2025-05-14",
      "posiciones": [
        5,
        8,
        17,
        29,
        39,
        43
      ]
    },
    {
      "fecha": "2025-05-18",
      "posiciones": [
        6,
        18,
        25,
        33,
        45,
        46
      ]
    },
    {
      "fecha": "2025-05-21",
      "posiciones": [
        2,
        14,
        15,
        22,
        29,
        46
      ]
    },
    {
      "fecha": "2025-05-25",
      "posiciones": [
        3,
        17,
        28,
        34,
        41,
        46
      ]
    },
    {
      "fecha": "2025-05-28",
      "posiciones": [
        12,
        15,
        19,
        20,
        25,
        42
      ]
    },
    {
      "fecha": "2025-06-01",
      "posiciones": [
        4,
        10,
        16,
        21,
        37,
        39
      ]
    },
    {
      "fecha": "2025-06-04",
      "posiciones": [
        3,
        12,
        16,
        35,
        38,
        39
      ]
    },
    {
      "fecha": "2025-06-08",
      "posiciones": [
        3,
        32,
        35,
        37,
        38,
        41
      ]
    },
    {
      "fecha": "2025-06-11",
      "posiciones": [
        14,
        24,
        36,
        38,
        39,
        40
      ]
    },
    {
      "fecha": "2025-06-15",
      "posiciones": [
        3,
        14,
        22,
        25,
        36,
        42
      ]
    },
    {
      "fecha": "2025-06-18",
      "posiciones": [
        6,
        22,
        27,
        39,
        40,
        43
      ]
    },
    {
      "fecha": "2025-06-22",
      "posiciones": [
        4,
        18,
        24,
        26,
        27,
        29
      ]
    },
    {
      "fecha": "2025-06-25",
      "posiciones": [
        9,
        11,
        21,
        23,
        36,
        38
      ]
    },
    {
      "fecha": "2025-06-29",
      "posiciones": [
        6,
        8,
        11,
        23,
        28,
        29
      ]
    },
    {
      "fecha": "2025-07-02",
      "posiciones": [
        2,
        8,
        19,
        22,
        41,
        42
      ]
    },
    {
      "fecha": "2025-07-06",
      "posiciones": [
        5,
        18,
        31,
        33,
        41,
        44
      ]
    },
    {
      "fecha": "2025-07-09",
      "posiciones": [
        10,
        20,
        23,
        26,
        40,
        45
      ]
    },
    {
      "fecha": "2025-07-13",
      "posiciones": [
        3,
        24,
        26,
        33,
        36,
        40
      ]
    },
    {
      "fecha": "2025-07-16",
      "posiciones": [
        3,
        10,
        18,
        28,
        32,
        35
      ]
    },
    {
      "fecha": "2025-07-20",
      "posiciones": [
        12,
        13,
        28,
        31,
        41,
        43
      ]
    },
    {
      "fecha": "2025-07-23",
      "posiciones": [
        9,
        10,
        12,
        16,
        33,
        46
      ]
    },
    {
      "fecha": "2025-07-27",
      "posiciones": [
        14,
        23,
        31,
        33,
        43,
        45
      ]
    },
    {
      "fecha": "2025-07-30",
      "posiciones": [
        1,
        6,
        23,
        27,
        40,
        43
      ]
    },
    {
      "fecha": "2025-08-03",
      "posiciones": [
        1,
        5,
        8,
        10,
        29,
        37
      ]
    },
    {
      "fecha": "2025-08-06",
      "posiciones": [
        10,
        12,
        16,
        17,
        34,
        43
      ]
    },
    {
      "fecha": "2025-08-10",
      "posiciones": [
        6,
        14,
        24,
        28,
        36,
        44
      ]
    },
    {
      "fecha": "2025-08-13",
      "posiciones": [
        9,
        11,
        12,
        23,
        27,
        36
      ]
    },
    {
      "fecha": "2025-08-17",
      "posiciones": [
        10,
        13,
        24,
        26,
        27,
        36
      ]
    },
    {
      "fecha": "2025-08-20",
      "posiciones": [
        4,
        18,
        28,
        32,
        35,
        36
      ]
    },
    {
      "fecha": "2025-08-24",
      "posiciones": [
        10,
        12,
        16,
        28,
        30,
        41
      ]
    },
    {
      "fecha": "2025-08-27",
      "posiciones": [
        1,
        3,
        5,
        11,
        15,
        43
      ]
    },
    {
      "fecha": "2025-08-31",
      "posiciones": [
        13,
        16,
        20,
        22,
        23,
        28
      ]
    },
    {
      "fecha": "2025-09-03",
      "posiciones": [
        6,
        11,
        14,
        15,
        18,
        24
      ]
    },
    {
      "fecha": "2025-09-07",
      "posiciones": [
        2,
        18,
        21,
        25,
        38,
        45
      ]
    },
    {
      "fecha": "2025-09-10",
      "posiciones": [
        7,
        13,
        18,
        19,
        31,
        38
      ]
    },
    {
      "fecha": "2025-09-14",
      "posiciones": [
        2,
        14,
        16,
        17,
        18,
        37
      ]
    },
    {
      "fecha": "2025-09-17",
      "posiciones": [
        14,
        15,
        33,
        34,
        41,
        45
      ]
    },
    {
      "fecha": "2025-09-21",
      "posiciones": [
        7,
        10,
        18,
        31,
        32,
        43
      ]
    },
    {
      "fecha": "2025-09-24",
      "posiciones": [
        2,
        4,
        6,
        26,
        37,
        44
      ]
    },
    {
      "fecha": "2025-09-28",
      "posiciones": [
        6,
        8,
        14,
        16,
        26,
        29
      ]
    },
    {
      "fecha": "2025-10-01",
      "posiciones": [
        3,
        7,
        13,
        22,
        45,
        46
      ]
    },
    {
      "fecha": "2025-10-05",
      "posiciones": [
        5,
        15,
        25,
        34,
        38,
        45
      ]
    },
    {
      "fecha": "2025-10-08",
      "posiciones": [
        2,
        3,
        22,
        28,
        34,
        45
      ]
    },
    {
      "fecha": "2025-10-12",
      "posiciones": [
        11,
        14,
        18,
        21,
        32,
        37
      ]
    },
    {
      "fecha": "2025-10-15",
      "posiciones": [
        1,
        19,
        29,
        41,
        42,
        46
      ]
    },
    {
      "fecha": "2025-10-19",
      "posiciones": [
        1,
        4,
        15,
        20,
        34,
        46
      ]
    },
    {
      "fecha": "2025-10-22",
      "posiciones": [
        1,
        15,
        17,
        19,
        27,
        37
      ]
    },
    {
      "fecha": "2025-10-26",
      "posiciones": [
        1,
        11,
        19,
        30,
        38,
        39
      ]
    },
    {
      "fecha": "2025-10-29",
      "posiciones": [
        22,
        30,
        32,
        38,
        44,
        46
      ]
    },
    {
      "fecha": "2025-11-02",
      "posiciones": [
        2,
        5,
        15,
        24,
        25,
        42
      ]
    },
    {
      "fecha": "2025-11-05",
      "posiciones": [
        15,
        17,
        25,
        33,
        34,
        46
      ]
    },
    {
      "fecha": "2025-11-09",
      "posiciones": [
        1,
        4,
        14,
        24,
        40,
        41
      ]
    },
    {
      "fecha": "2025-11-12",
      "posiciones": [
        1,
        23,
        33,
        41,
        43,
        46
      ]
    },
    {
      "fecha": "2025-11-16",
      "posiciones": [
        15,
        18,
        24,
        25,
        28,
        34
      ]
    },
    {
      "fecha": "2025-11-19",
      "posiciones": [
        1,
        23,
        28,
        29,
        40,
        42
      ]
    },
    {
      "fecha": "2025-11-23",
      "posiciones": [
        1,
        5,
        6,
        13,
        33,
        38
      ]
    },
    {
      "fecha": "2025-11-26",
      "posiciones": [
        7,
        13,
        14,
        15,
        27,
        42
      ]
    },
    {
      "fecha": "2025-11-30",
      "posiciones": [
        12,
        17,
        38,
        40,
        42,
        46
      ]
    },
    {
      "fecha": "2025-12-03",
      "posiciones": [
        5,
        8,
        9,
        27,
        32,
        43
      ]
    },
    {
      "fecha": "2025-12-07",
      "posiciones": [
        1,
        2,
        3,
        27,
        28,
        39
      ]
    },
    {
      "fecha": "2025-12-10",
      "posiciones": [
        1,
        12,
        18,
        21,
        23,
        44
      ]
    },
    {
      "fecha": "2025-12-14",
      "posiciones": [
        4,
        11,
        12,
        28,
        33,
        46
      ]
    },
    {
      "fecha": "2025-12-17",
      "posiciones": [
        9,
        13,
        15,
        22,
        35,
        38
      ]
    },
    {
      "fecha": "2025-12-21",
      "posiciones": [
        8,
        12,
        15,
        21,
        24,
        42
      ]
    },
    {
      "fecha": "2025-12-24",
      "posiciones": [
        4,
        6,
        14,
        21,
        30,
        44
      ]
    },
    {
      "fecha": "2025-12-28",
      "posiciones": [
        13,
        23,
        27,
        28,
        38,
        46
      ]
    },
    {
      "fecha": "2025-12-31",
      "posiciones": [
        2,
        4,
        8,
        20,
        33,
        42
      ]
    },
    {
      "fecha": "2026-01-04",
      "posiciones": [
        4,
        21,
        27,
        28,
        31,
        34
      ]
    },
    {
      "fecha": "2026-01-07",
      "posiciones": [
        18,
        25,
        30,
        31,
        39,
        42
      ]
    },
    {
      "fecha": "2026-01-11",
      "posiciones": [
        15,
        21,
        22,
        28,
        29,
        37
      ]
    },
    {
      "fecha": "2026-01-14",
      "posiciones": [
        8,
        12,
        14,
        23,
        33,
        37
      ]
    },
    {
      "fecha": "2026-01-18",
      "posiciones": [
        2,
        12,
        25,
        28,
        37,
        40
      ]
    },
    {
      "fecha": "2026-01-21",
      "posiciones": [
        7,
        24,
        31,
        36,
        42,
        43
      ]
    },
    {
      "fecha": "2026-01-25",
      "posiciones": [
        3,
        4,
        8,
        12,
        18,
        32
      ]
    },
    {
      "fecha": "2026-01-28",
      "posiciones": [
        5,
        27,
        32,
        35,
        41,
        43
      ]
    },
    {
      "fecha": "2026-02-01",
      "posiciones": [
        4,
        16,
        18,
        23,
        35,
        36
      ]
    },
    {
      "fecha": "2026-02-04",
      "posiciones": [
        7,
        15,
        25,
        33,
        39,
        40
      ]
    },
    {
      "fecha": "2026-02-08",
      "posiciones": [
        2,
        5,
        8,
        17,
        38,
        46
      ]
    },
    {
      "fecha": "2026-02-11",
      "posiciones": [
        11,
        26,
        30,
        39,
        42,
        45
      ]
    },
    {
      "fecha": "2026-02-15",
      "posiciones": [
        4,
        17,
        25,
        34,
        38,
        39
      ]
    },
    {
      "fecha": "2026-02-18",
      "posiciones": [
        1,
        25,
        37,
        40,
        44,
        45
      ]
    },
    {
      "fecha": "2026-02-22",
      "posiciones": [
        3,
        6,
        10,
        13,
        32,
        46
      ]
    },
    {
      "fecha": "2026-02-25",
      "posiciones": [
        3,
        24,
        26,
        28,
        37,
        40
      ]
    },
    {
      "fecha": "2026-03-01",
      "posiciones": [
        1,
        24,
        25,
        29,
        36,
        43
      ]
    },
    {
      "fecha": "2026-03-04",
      "posiciones": [
        16,
        19,
        22,
        25,
        27,
        41
      ]
    },
    {
      "fecha": "2026-03-08",
      "posiciones": [
        3,
        8,
        15,
        30,
        41,
        43
      ]
    },
    {
      "fecha": "2026-03-11",
      "posiciones": [
        9,
        10,
        28,
        32,
        33,
        35
      ]
    },
    {
      "fecha": "2026-03-15",
      "posiciones": [
        11,
        12,
        18,
        22,
        32,
        43
      ]
    },
    {
      "fecha": "2026-03-18",
      "posiciones": [
        23,
        24,
        34,
        39,
        43,
        44
      ]
    },
    {
      "fecha": "2026-03-22",
      "posiciones": [
        3,
        7,
        14,
        16,
        21,
        43
      ]
    },
    {
      "fecha": "2026-03-25",
      "posiciones": [
        4,
        24,
        25,
        38,
        42,
        45
      ]
    },
    {
      "fecha": "2026-03-29",
      "posiciones": [
        1,
        5,
        17,
        25,
        31,
        43
      ]
    },
    {
      "fecha": "2026-04-01",
      "posiciones": [
        5,
        10,
        18,
        20,
        24,
        28
      ]
    },
    {
      "fecha": "2026-04-05",
      "posiciones": [
        2,
        6,
        13,
        27,
        33,
        43
      ]
    },
    {
      "fecha": "2026-04-08",
      "posiciones": [
        2,
        4,
        25,
        30,
        37,
        45
      ]
    },
    {
      "fecha": "2026-04-12",
      "posiciones": [
        3,
        14,
        31,
        35,
        41,
        46
      ]
    },
    {
      "fecha": "2026-04-15",
      "posiciones": [
        1,
        3,
        8,
        10,
        14,
        25
      ]
    },
    {
      "fecha": "2026-04-19",
      "posiciones": [
        2,
        33,
        37,
        38,
        42,
        46
      ]
    },
    {
      "fecha": "2026-04-22",
      "posiciones": [
        6,
        10,
        15,
        18,
        24,
        25
      ]
    },
    {
      "fecha": "2026-04-26",
      "posiciones": [
        1,
        10,
        14,
        24,
        43,
        44
      ]
    },
    {
      "fecha": "2026-04-29",
      "posiciones": [
        11,
        14,
        20,
        27,
        28,
        32
      ]
    },
    {
      "fecha": "2026-05-03",
      "posiciones": [
        11,
        24,
        33,
        36,
        39,
        46
      ]
    },
    {
      "fecha": "2026-05-06",
      "posiciones": [
        11,
        24,
        33,
        35,
        39,
        43
      ]
    },
    {
      "fecha": "2026-05-10",
      "posiciones": [
        1,
        22,
        32,
        34,
        37,
        39
      ]
    },
    {
      "fecha": "2026-05-13",
      "posiciones": [
        5,
        9,
        16,
        27,
        30,
        36
      ]
    },
    {
      "fecha": "2026-05-17",
      "posiciones": [
        12,
        17,
        18,
        28,
        42,
        44
      ]
    },
    {
      "fecha": "2026-05-20",
      "posiciones": [
        8,
        10,
        19,
        28,
        32,
        45
      ]
    },
    {
      "fecha": "2026-05-24",
      "posiciones": [
        17,
        19,
        23,
        34,
        42,
        43
      ]
    },
    {
      "fecha": "2026-05-27",
      "posiciones": [
        1,
        6,
        24,
        31,
        37,
        42
      ]
    },
    {
      "fecha": "2026-05-31",
      "posiciones": [
        7,
        15,
        21,
        29,
        31,
        35
      ]
    },
    {
      "fecha": "2026-06-03",
      "posiciones": [
        1,
        33,
        36,
        37,
        42,
        43
      ]
    },
    {
      "fecha": "2026-06-07",
      "posiciones": [
        9,
        16,
        23,
        25,
        41,
        45
      ]
    },
    {
      "fecha": "2026-06-10",
      "posiciones": [
        7,
        9,
        39,
        40,
        43,
        44
      ]
    },
    {
      "fecha": "2026-06-14",
      "posiciones": [
        3,
        5,
        18,
        21,
        24,
        32
      ]
    },
    {
      "fecha": "2026-06-17",
      "posiciones": [
        4,
        12,
        17,
        19,
        20,
        44
      ]
    },
    {
      "fecha": "2026-06-21",
      "posiciones": [
        7,
        11,
        19,
        22,
        26,
        32
      ]
    },
    {
      "fecha": "2026-06-24",
      "posiciones": [
        6,
        10,
        24,
        25,
        42,
        45
      ]
    },
    {
      "fecha": "2026-06-28",
      "posiciones": [
        7,
        8,
        15,
        16,
        29,
        45
      ]
    },
    {
      "fecha": "2026-07-01",
      "posiciones": [
        5,
        14,
        20,
        28,
        31,
        36
      ]
    },
    {
      "fecha": "2026-07-05",
      "posiciones": [
        6,
        15,
        17,
        18,
        32,
        33
      ]
    },
    {
      "fecha": "2026-07-08",
      "posiciones": [
        3,
        10,
        19,
        33,
        41,
        45
      ]
    },
    {
      "fecha": "2026-07-12",
      "posiciones": [
        1,
        19,
        21,
        26,
        31,
        41
      ]
    },
    {
      "fecha": "2026-07-15",
      "posiciones": [
        5,
        8,
        21,
        24,
        38,
        45
      ]
    },
    {
      "fecha": "2026-07-16",
      "posiciones": [
        41,
        42,
        43,
        44,
        45,
        46
      ]
    },
    {
      "fecha": "2026-07-19",
      "posiciones": [
        9,
        18,
        25,
        32,
        33,
        40
      ]
    },
    {
      "fecha": "2026-07-22",
      "posiciones": [
        10,
        12,
        17,
        20,
        40,
        41
      ]
    },
    {
      "fecha": "2026-07-26",
      "posiciones": [
        3,
        11,
        12,
        17,
        35,
        38
      ]
    },
    {
      "fecha": "2026-07-29",
      "posiciones": [
        4,
        8,
        13,
        32,
        40,
        46
      ]
    },
    {
      "fecha": "2026-08-02",
      "posiciones": [
        5,
        14,
        19,
        30,
        38,
        46
      ]
    },
    {
      "fecha": "2026-08-05",
      "posiciones": [
        2,
        4,
        11,
        18,
        21,
        25
      ]
    },
    {
      "fecha": "2026-08-09",
      "posiciones": [
        2,
        4,
        17,
        20,
        22,
        27
      ]
    },
    {
      "fecha": "2026-08-12",
      "posiciones": [
        7,
        14,
        15,
        16,
        30,
        46
      ]
    },
    {
      "fecha": "2026-08-16",
      "posiciones": [
        6,
        19,
        20,
        37,
        39,
        45
      ]
    },
    {
      "fecha": "2026-08-19",
      "posiciones": [
        10,
        30,
        33,
        34,
        38,
        41
      ]
    },
    {
      "fecha": "2026-08-23",
      "posiciones": [
        4,
        14,
        16,
        17,
        25,
        33
      ]
    },
    {
      "fecha": "2026-08-26",
      "posiciones": [
        1,
        9,
        10,
        27,
        30,
        43
      ]
    },
    {
      "fecha": "2026-08-30",
      "posiciones": [
        2,
        7,
        17,
        20,
        23,
        45
      ]
    },
    {
      "fecha": "2026-09-02",
      "posiciones": [
        28,
        35,
        36,
        40,
        43,
        46
      ]
    },
    {
      "fecha": "2026-09-06",
      "posiciones": [
        2,
        11,
        26,
        30,
        36,
        43
      ]
    },
    {
      "fecha": "2026-09-09",
      "posiciones": [
        5,
        11,
        12,
        15,
        37,
        45
      ]
    },
    {
      "fecha": "2026-09-13",
      "posiciones": [
        6,
        7,
        8,
        32,
        43,
        44
      ]
    },
    {
      "fecha": "2026-09-16",
      "posiciones": [
        1,
        26,
        33,
        34,
        38,
        44
      ]
    },
    {
      "fecha": "2026-09-20",
      "posiciones": [
        2,
        9,
        15,
        16,
        18,
        22
      ]
    },
    {
      "fecha": "2026-09-23",
      "posiciones": [
        3,
        10,
        18,
        30,
        44,
        45
      ]
    },
    {
      "fecha": "2026-09-27",
      "posiciones": [
        4,
        5,
        10,
        22,
        25,
        34
      ]
    },
    {
      "fecha": "2026-09-30",
      "posiciones": [
        7,
        14,
        18,
        31,
        33,
        40
      ]
    },
    {
      "fecha": "2026-10-04",
      "posiciones": [
        6,
        8,
        9,
        11,
        16,
        38
      ]
    },
    {
      "fecha": "2026-10-07",
      "posiciones": [
        3,
        12,
        19,
        30,
        34,
        46
      ]
    },
    {
      "fecha": "2026-10-11",
      "posiciones": [
        16,
        18,
        19,
        24,
        37,
        44
      ]
    },
    {
      "fecha": "2026-10-14",
      "posiciones": [
        1,
        7,
        15,
        26,
        28,
        34
      ]
    },
    {
      "fecha": "2026-10-18",
      "posiciones": [
        4,
        17,
        18,
        22,
        27,
        42
      ]
    },
    {
      "fecha": "2026-10-21",
      "posiciones": [
        1,
        3,
        15,
        17,
        21,
        39
      ]
    },
    {
      "fecha": "2026-10-25",
      "posiciones": [
        5,
        7,
        14,
        15,
        20,
        44
      ]
    },
    {
      "fecha": "2026-10-28",
      "posiciones": [
        4,
        7,
        9,
        18,
        19,
        34
      ]
    },
    {
      "fecha": "2026-11-01",
      "posiciones": [
        10,
        13,
        16,
        25,
        26,
        37
      ]
    },
    {
      "fecha": "2026-11-04",
      "posiciones": [
        11,
        30,
        33,
        40,
        43,
        45
      ]
    },
    {
      "fecha": "2026-11-08",
      "posiciones": [
        4,
        6,
        16,
        17,
        20,
        33
      ]
    },
    {
      "fecha": "2026-11-11",
      "posiciones": [
        15,
        21,
        22,
        35,
        43,
        45
      ]
    },
    {
      "fecha": "2026-11-15",
      "posiciones": [
        10,
        27,
        30,
        35,
        37,
        41
      ]
    },
    {
      "fecha": "2026-11-18",
      "posiciones": [
        12,
        20,
        29,
        37,
        39,
        40
      ]
    },
    {
      "fecha": "2026-11-22",
      "posiciones": [
        11,
        16,
        23,
        37,
        41,
        43
      ]
    },
    {
      "fecha": "2026-11-25",
      "posiciones": [
        20,
        21,
        27,
        35,
        36,
        43
      ]
    },
    {
      "fecha": "2026-11-29",
      "posiciones": [
        4,
        5,
        6,
        16,
        34,
        40
      ]
    }
  ]
};

function aplicarEstadoPrecargado2911() {
  inicializarAtrasosCero();
  historialBrumaAtrasos = [];
  if (ESTADO_PRECARGADO_29_11 && ESTADO_PRECARGADO_29_11.atrasosMap) {
    for (let id = 1; id <= 46; id++) {
      atrasosMap[id] = Number(ESTADO_PRECARGADO_29_11.atrasosMap[String(id)] || 0);
    }
    ultimaFechaManana = ESTADO_PRECARGADO_29_11.ultimaFechaManana || CORTE_MAX_FECHA;
    totalMananasProcesadas = Number(ESTADO_PRECARGADO_29_11.totalMananasProcesadas || 0);
    if (Array.isArray(ESTADO_PRECARGADO_29_11.historialBrumaAtrasos)) {
      historialBrumaAtrasos = ESTADO_PRECARGADO_29_11.historialBrumaAtrasos.map((x) => ({
        fecha: x.fecha,
        posiciones: Array.isArray(x.posiciones) ? x.posiciones.map(Number) : []
      }));
    }
  }
}

function inicializarAtrasosCero() {
  atrasosMap = {};
  for (let id = 1; id <= 46; id++) atrasosMap[id] = 0;
  ultimaFechaManana = CORTE_MAX_FECHA;
  totalMananasProcesadas = 0;
}

function cargarEstado() {
  aplicarEstadoPrecargado2911();
  try {
    const rawEst = localStorage.getItem(KEY_ESTADO_ATRASOS);
    if (rawEst) {
      const p = JSON.parse(rawEst);
      if (p && p.atrasosMap) {
        for (let id = 1; id <= 46; id++) {
          atrasosMap[id] = Number(p.atrasosMap[id] || 0);
        }
        ultimaFechaManana = p.ultimaFechaManana || CORTE_MAX_FECHA;
        totalMananasProcesadas = Number(p.totalMananasProcesadas || 0);
      }
    }
    const rawBruma = localStorage.getItem(KEY_BRUMA_ATRASOS);
    if (rawBruma) {
      const pb = JSON.parse(rawBruma);
      if (Array.isArray(pb) && pb.length > 0) {
        historialBrumaAtrasos = pb;
      }
    }
  } catch (_) {}
}

function guardarEstado() {
  try {
    localStorage.setItem(
      KEY_ESTADO_ATRASOS,
      JSON.stringify({
        atrasosMap,
        ultimaFechaManana,
        totalMananasProcesadas
      })
    );
    localStorage.setItem(KEY_BRUMA_ATRASOS, JSON.stringify(historialBrumaAtrasos));
  } catch (_) {}
}

function getNombre(id) {
  return nombresMap[id] || `Amigo #${id}`;
}

function obtenerRankingAtrasos() {
  // Más atrasado arriba (mayor atraso primero), menos atrasado / salió último abajo
  const lista = [];
  for (let id = 1; id <= 46; id++) {
    lista.push({
      id,
      nombre: getNombre(id),
      atraso: Number(atrasosMap[id] || 0)
    });
  }
  lista.sort((a, b) => {
    if (b.atraso !== a.atraso) return b.atraso - a.atraso;
    return a.id - b.id;
  });
  return lista;
}

function aplicarJornadaManana(fechaStr, asistentesIds, registrarEnBruma = true) {
  const rankingPrevio = obtenerRankingAtrasos();
  const posPorId = {};
  rankingPrevio.forEach((item, idx) => {
    posPorId[item.id] = idx + 1; // 1..46
  });

  const asistSet = new Set(
    (asistentesIds || [])
      .map(Number)
      .filter((n) => Number.isInteger(n) && n >= 1 && n <= 46)
  );

  // Posiciones (1..46) del ranking vigente donde cayeron los que asistieron esta mañana
  const posicionesCaidas = [];
  asistSet.forEach((id) => {
    const p = posPorId[id];
    if (p >= 1 && p <= 46) posicionesCaidas.push(p);
  });
  posicionesCaidas.sort((a, b) => a - b);

  // Regla de atraso:
  // - Si asistió en esta mañana: atraso = 0
  // - Si no asistió: atraso + 1
  for (let id = 1; id <= 46; id++) {
    if (asistSet.has(id)) {
      atrasosMap[id] = 0;
    } else {
      atrasosMap[id] = Number(atrasosMap[id] || 0) + 1;
    }
  }

  totalMananasProcesadas += 1;
  if (fechaStr) {
    ultimaFechaManana = fechaStr;
  }

  if (registrarEnBruma) {
    historialBrumaAtrasos.push({
      fecha: fechaStr || ultimaFechaManana,
      posiciones: posicionesCaidas
    });
  }

  return posicionesCaidas;
}

function obtenerTop2SumaRealVentana(winSize) {
  const tramo = winSize > 0 ? historialBrumaAtrasos.slice(-winSize) : historialBrumaAtrasos;
  const conteo = new Array(46).fill(0);
  tramo.forEach((entry) => {
    (entry.posiciones || []).forEach((p) => {
      const idx = Number(p) - 1;
      if (idx >= 0 && idx < 46) conteo[idx] += 1;
    });
  });

  const rankingActual = obtenerRankingAtrasos();
  const candidatos = Array.from({ length: 46 }, (_, idx) => ({
    pos: idx + 1,
    suma: conteo[idx]
  }))
    .filter((x) => x.suma > 0)
    .sort((a, b) => {
      if (b.suma !== a.suma) return b.suma - a.suma;
      return a.pos - b.pos;
    })
    .slice(0, 2);

  return candidatos.map((c) => {
    const itemTabla = rankingActual[c.pos - 1] || null;
    return {
      pos: c.pos,
      suma: c.suma,
      amigoId: itemTabla ? itemTabla.id : null,
      nombre: itemTabla ? itemTabla.nombre : "—",
      atraso: itemTabla ? itemTabla.atraso : 0
    };
  });
}

function renderizarSeleccionVentanas() {
  const cont = document.getElementById("selector-ventanas-body");
  if (!cont) return;

  const tieneNombresCargados = Object.keys(nombresMap).length > 0;
  const avisoNombres = tieneNombresCargados
    ? `<span style="color:#86efac;">Nombres cargados (${Object.keys(nombresMap).length}/46)</span>`
    : `<span style="color:#fde047;">Sin nombres_46.json aún: mostrando ID genérico (subí nombres_46.json al repo para ver nombres reales)</span>`;

  const ventanasCfg = [
    { key: "win2", label: "Últ. 2 mañanas", win: 2 },
    { key: "win3", label: "Últ. 3 mañanas", win: 3 },
    { key: "win5", label: "Últ. 5 mañanas", win: 5 }
  ];

  const bloques = ventanasCfg.map((v) => {
    const picks = obtenerTop2SumaRealVentana(v.win);
    const itemsHtml = picks.length
      ? picks.map((p) => `
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; background:rgba(15,23,42,0.8); border:1px solid rgba(239,68,68,0.35); border-radius:8px; padding:6px 8px; margin-top:6px;">
            <div>
              <div style="font-size:12px; font-weight:700; color:#fca5a5;">Puesto ${p.pos}° <span style="color:#ff3b3b;">(Suma: ${p.suma})</span></div>
              <div style="font-size:12px; color:#f8fafc; font-weight:600;">#${p.amigoId} · ${p.nombre}</div>
            </div>
            <span class="tag-bloque" style="white-space:nowrap;">${p.atraso === 0 ? "Salió último" : "Atraso " + p.atraso}</span>
          </div>
        `).join("")
      : `<div style="font-size:11px; color:#94a3b8; margin-top:6px;">Sin sumas mayores a 0.</div>`;

    return `
      <div style="background:rgba(7,13,25,0.7); border:1px solid var(--border); border-radius:10px; padding:8px;">
        <div style="font-size:11px; font-weight:700; color:#7dd3fc;">${v.label}</div>
        ${itemsHtml}
      </div>
    `;
  }).join("");

  const todosPicks = ventanasCfg.flatMap((v) =>
    obtenerTop2SumaRealVentana(v.win).map((p) => ({ ...p, ventana: v.label }))
  );

  const resumenUnico = [];
  const vistos = new Set();
  todosPicks.forEach((p) => {
    const clave = `${p.pos}-${p.amigoId}`;
    if (!vistos.has(clave)) {
      vistos.add(clave);
      resumenUnico.push(p);
    }
  });

  const listaFinalTxt = resumenUnico
    .map((p) => `${p.pos}° → #${p.amigoId} ${p.nombre}`)
    .join("  |  ");

  cont.innerHTML = `
    <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap:8px;">
      ${bloques}
    </div>
    <div style="margin-top:10px; background:rgba(239,68,68,0.1); border:1px solid rgba(239,68,68,0.45); border-radius:9px; padding:8px 10px;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
        <strong style="font-size:12px; color:#fecaca;">Lista separada lista para usar (${resumenUnico.length} puestos/amigos):</strong>
        <button id="btn-copiar-seleccion" type="button" class="mini-toggle active" style="cursor:pointer;">Copiar lista</button>
      </div>
      <div id="txt-lista-seleccion" style="font-size:12px; color:#fff; font-weight:600; word-break:break-word;">${listaFinalTxt || "—"}</div>
      <div style="font-size:10px; margin-top:5px;">${avisoNombres}</div>
    </div>
  `;

  const btnCopy = document.getElementById("btn-copiar-seleccion");
  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      const texto = listaFinalTxt || "";
      if (navigator.clipboard && texto) {
        navigator.clipboard.writeText(texto).then(() => {
          btnCopy.textContent = "¡Copiado!";
          setTimeout(() => { btnCopy.textContent = "Copiar lista"; }, 1500);
        }).catch(() => {});
      }
    });
  }
}

function renderizarListaAtrasos() {
  const cont = document.getElementById("lista-atrasos");
  if (!cont) return;
  const ordenados = obtenerRankingAtrasos();
  const maxAtr = Math.max(...ordenados.map((x) => x.atraso), 1);

  document.getElementById("meta-atrasos").textContent =
    `Solo Mañana · ${totalMananasProcesadas} jornadas · Corte/última: ${ultimaFechaManana}`;
  document.getElementById("lbl-corte-fecha").textContent = ultimaFechaManana;

  cont.innerHTML = ordenados
    .map((it, idx) => {
      const pos = idx + 1;
      const ancho = Math.min(100, Math.round((it.atraso / maxAtr) * 100));
      const tagEstado = it.atraso === 0 ? "Salió último" : `Atraso ${it.atraso}`;
      return `
        <article class="row-item ${pos <= 11 ? "top11" : ""}">
          <div class="pos-num">${pos}°</div>
          <div class="person-main">
            <div class="person-top">
              <span class="person-id">#${it.id}</span>
              <span class="person-name">${it.nombre}</span>
              <span class="tag-bloque">${tagEstado}</span>
            </div>
            <div class="bar-track" style="height:5px; background:rgba(148,163,184,0.14); border-radius:999px; margin-top:4px; overflow:hidden;">
              <div style="width:${ancho}%; height:100%; background:${it.atraso === 0 ? "#38bdf8" : "#fbbf24"};"></div>
            </div>
          </div>
          <div class="person-right">
            <span class="prob-val" style="color:${it.atraso === 0 ? "#7dd3fc" : "#fde047"};">${it.atraso}</span>
          </div>
        </article>
      `;
    })
    .join("");

  renderizarSeleccionVentanas();
}

function calcularDensidadGaussiana(arr) {
  const sigma = 2.15;
  const twoSigmaSq = 2 * sigma * sigma;
  const densidad = new Array(46).fill(0);
  for (let x = 0; x < 46; x++) {
    let suma = 0;
    for (let i = 0; i < 46; i++) {
      if (arr[i] > 0) {
        const d = x - i;
        suma += arr[i] * Math.exp(-(d * d) / twoSigmaSq);
      }
    }
    densidad[x] = suma;
  }
  return densidad;
}

function calcularContraGaussiana(arr) {
  // Contra-formula: eleva los ceros en cresta usando la misma campana gaussiana invertida
  // (donde hubo 0 aciertos -> peso 1; donde hubo aciertos -> peso 0)
  const arrCeros = arr.map((v) => (v === 0 ? 1 : 0));
  return calcularDensidadGaussiana(arrCeros);
}

function renderizarBrumaAtrasos() {
  try {
  const tramo = ventanaBruma > 0 ? historialBrumaAtrasos.slice(-ventanaBruma) : historialBrumaAtrasos;
  const conteoPos = new Array(46).fill(0);
  tramo.forEach((entry) => {
    (entry.posiciones || []).forEach((p) => {
      const idx = Number(p) - 1;
      if (idx >= 0 && idx < 46) conteoPos[idx] += 1;
    });
  });

  const densidad = calcularDensidadGaussiana(conteoPos);
  const contraDensidad = calcularContraGaussiana(conteoPos);
  const totalHits = conteoPos.reduce((a, b) => a + b, 0);
  const maxDens = Math.max(...densidad, 0.001);
  const maxContra = Math.max(...contraDensidad, 0.001);

  const zonasDef = [
    { nombre: "Z1", rango: "1–11", ini: 0, fin: 10 },
    { nombre: "Z2", rango: "12–22", ini: 11, fin: 21 },
    { nombre: "Z3", rango: "23–33", ini: 22, fin: 32 },
    { nombre: "Z4", rango: "34–44", ini: 33, fin: 43 },
    { nombre: "Z5", rango: "45–46", ini: 44, fin: 45 }
  ];

  const pesosZonas = zonasDef.map((z) => {
    let suma = 0;
    for (let k = z.ini; k <= z.fin; k++) suma += densidad[k];
    return { ...z, peso: suma };
  });
  const totalPeso = pesosZonas.reduce((acc, z) => acc + z.peso, 0) || 1;

  let zonaTxt = "—";
  let picoTxt = "—";
  if (totalHits > 0) {
    const topZ = [...pesosZonas].sort((a, b) => b.peso - a.peso)[0];
    const pct = Math.round((topZ.peso / totalPeso) * 100);
    zonaTxt = `${topZ.nombre} (${pct}%)`;
    const idxPico = densidad.indexOf(Math.max(...densidad));
    const rIni = Math.max(1, idxPico + 1 - 2);
    const rFin = Math.min(46, idxPico + 1 + 2);
    picoTxt = `${rIni}°–${rFin}°`;
  }

  document.getElementById("stat-mananas-win").textContent = `${tramo.length} (${totalHits})`;
  document.getElementById("stat-zona-atrasos").textContent = zonaTxt;
  document.getElementById("stat-pico-atrasos").textContent = picoTxt;

  const winLabel = ventanaBruma === 0 ? "Todo" : `Últ. ${ventanaBruma}`;
  document.getElementById("hint-bruma-atrasos").innerHTML =
    `Posiciones (1° a 46°) en el ranking de atrasos donde cayeron los asistentes de la mañana (<strong>${winLabel}</strong>).`;

  const zonasEl = document.getElementById("zonas-atrasos");
  if (zonasEl) {
    zonasEl.innerHTML = pesosZonas.map((z) => {
      const pct = totalHits > 0 ? Math.round((z.peso / totalPeso) * 100) : 0;
      const alpha = totalHits > 0 ? Math.min(0.45, 0.08 + (pct / 100) * 0.65) : 0.06;
      const borderCol = pct >= 28 ? "rgba(239,68,68,0.65)" : (pct >= 18 ? "rgba(249,115,22,0.45)" : "rgba(148,163,184,0.18)");
      return `
        <div style="background:rgba(249,115,22,${alpha.toFixed(2)}); border:1px solid ${borderCol}; border-radius:8px; padding:6px 4px; text-align:center;">
          <div style="font-size:10px; color:#cbd5e1; font-weight:600;">${z.nombre}</div>
          <div style="font-size:12px; font-weight:700; color:#fff;">${pct}%</div>
          <div style="font-size:9px; color:#94a3b8;">${z.rango}</div>
        </div>
      `;
    }).join("");
  }

  const hbarEl = document.getElementById("hbar-atrasos");
  const canvasWrap = document.getElementById("canvas-wrap-atrasos");

  if (vistaBruma === "hbar") {
    canvasWrap.classList.add("hidden");
    hbarEl.classList.remove("hidden");

    const maxSumaReal = Math.max(...conteoPos, 0);
    const indicesPorSuma = Array.from({ length: 46 }, (_, i) => i)
      .filter((i) => conteoPos[i] > 0)
      .sort((a, b) => {
        if (conteoPos[b] !== conteoPos[a]) return conteoPos[b] - conteoPos[a];
        return a - b;
      });

    const indicesPorGauss = Array.from({ length: 46 }, (_, i) => i)
      .sort((a, b) => {
        if (densidad[b] !== densidad[a]) return densidad[b] - densidad[a];
        if (conteoPos[b] !== conteoPos[a]) return conteoPos[b] - conteoPos[a];
        return a - b;
      });
    const gaussTop2Set = new Set(totalHits > 0 ? indicesPorGauss.slice(0, 2) : []);
    const gaussTop6Set = new Set(totalHits > 0 ? indicesPorGauss.slice(0, 6) : []);

    const top2Set = new Set(indicesPorSuma.slice(0, 2));
    const top5Set = new Set(indicesPorSuma.slice(0, 5));
    const top2Resumen = indicesPorSuma.slice(0, 2).map((i) => `${i + 1}° (suma ${conteoPos[i]})`).join(" · ");
    const gaussTop2Resumen = totalHits > 0
      ? indicesPorGauss.slice(0, 2).map((i) => `${i + 1}°`).join(" · ")
      : "—";

    const bannerHtml = `
      <div style="background:rgba(16,185,129,0.10); border:1px solid rgba(16,185,129,0.38); border-radius:8px; padding:6px 10px; margin-bottom:6px; font-size:11px; color:#d1fae5; display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
        <span><strong style="color:#ef4444;">Top 2 suma real (${winLabel}):</strong> ${top2Resumen || "—"}</span>
        <span style="font-size:10px; color:#6ee7b7;">Verde = pico gaussiano (${gaussTop2Resumen}) · Rojo = suma real</span>
      </div>
    `;

    const rowsHtml = Array.from({ length: 46 }, (_, idx) => {
      const pos = idx + 1;
      const val = conteoPos[idx];
      const wBar = totalHits > 0 ? Math.min(100, Math.round((densidad[idx] / maxDens) * 100)) : 0;
      const wContra = totalHits > 0 ? Math.min(100, Math.round((contraDensidad[idx] / maxContra) * 100)) : 0;
      const esGaussTop2 = gaussTop2Set.has(idx);
      const esGaussTop6 = gaussTop6Set.has(idx);
      const barBg = esGaussTop2
        ? "linear-gradient(90deg, #10b981, #4ade80)"
        : (esGaussTop6
          ? "linear-gradient(90deg, #059669, #34d399)"
          : "linear-gradient(90deg, #fbbf24, #ef4444)");
      const barGlow = esGaussTop2
        ? "box-shadow: 0 0 8px rgba(34, 197, 94, 0.75);"
        : (esGaussTop6 ? "box-shadow: 0 0 4px rgba(16, 185, 129, 0.45);" : "");

      const esTop2 = val > 0 && top2Set.has(idx);
      const esTop5 = val > 0 && top5Set.has(idx);
      const numStyle = esTop2
        ? "color:#ff3b3b; font-weight:800; font-size:13px; background:rgba(239,68,68,0.22); border:1px solid rgba(239,68,68,0.7); border-radius:6px; padding:1px 6px; display:inline-block;"
        : (esTop5
          ? "color:#ef4444; font-weight:800;"
          : (val > 0 ? "color:#fbbf24;" : "color:#64748b;"));
      const rowStyle = esGaussTop2
        ? "border-color:rgba(52,211,153,0.65); background:rgba(16,185,129,0.10);"
        : (esTop2 ? "border-color:rgba(239,68,68,0.55); background:rgba(239,68,68,0.08);" : "");
      return `
        <div class="hbar-row" style="${rowStyle}">
          <span class="hbar-pos" style="${esGaussTop2 ? "color:#6ee7b7;" : (esTop2 ? "color:#fca5a5;" : "")}">${pos}°</span>
          <div class="hbar-bars">
            <div class="hbar-track"><div class="hbar-fill-m" style="width:${wBar}%; background:${barBg}; ${barGlow}"></div></div>
            <div class="hbar-track" style="height:4px; margin-top:2px;"><div style="width:${wContra}%; height:100%; background:linear-gradient(90deg, #0284c7, #38bdf8); border-radius:999px;"></div></div>
          </div>
          <div class="hbar-nums" style="min-width:38px;"><span class="num-m" style="${numStyle}">${val}</span></div>
        </div>
      `;
    }).join("");

    hbarEl.innerHTML = bannerHtml + rowsHtml;
    return;
  }

  hbarEl.classList.add("hidden");
  canvasWrap.classList.remove("hidden");

  const canvas = document.getElementById("canvas-atrasos");
  if (!canvas) return;
  const parentW = (canvas.parentElement && canvas.parentElement.clientWidth) || 320;
  const rect = canvas.getBoundingClientRect();
  const cssWidth = Math.max(260, Math.min(parentW - 12, rect.width || parentW - 12));
  const cssHeight = 220;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.style.width = cssWidth + "px";
  canvas.style.height = cssHeight + "px";
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);

  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);
  const width = cssWidth;
  const height = cssHeight;

  const padLeft = 14;
  const padRight = 14;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const slotW = plotW / 46;

  zonasDef.forEach((z, idxZ) => {
    const x0 = padLeft + z.ini * slotW;
    const wZ = (z.fin - z.ini + 1) * slotW;
    ctx.fillStyle = idxZ % 2 === 0 ? "rgba(15, 23, 42, 0.55)" : "rgba(30, 41, 59, 0.35)";
    ctx.fillRect(x0, padTop, wZ, plotH);
  });

  if (totalHits > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 46; i++) {
      const dNorm = densidad[i] / maxDens;
      if (dNorm < 0.08) continue;
      const cx = padLeft + (i + 0.5) * slotW;
      const cy = padTop + plotH * (0.58 - dNorm * 0.22);
      const radius = slotW * (2.6 + dNorm * 3.4);
      const grad = ctx.createRadialGradient(cx, cy, radius * 0.08, cx, cy, radius);
      if (dNorm >= 0.72) {
        grad.addColorStop(0, `rgba(239, 68, 68, ${(0.34 * dNorm).toFixed(3)})`);
        grad.addColorStop(0.45, `rgba(249, 115, 22, ${(0.22 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(249, 115, 22, 0)");
      } else if (dNorm >= 0.38) {
        grad.addColorStop(0, `rgba(245, 158, 11, ${(0.26 * dNorm).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(251, 191, 36, ${(0.12 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(251, 191, 36, 0)");
      } else {
        grad.addColorStop(0, `rgba(250, 204, 21, ${(0.16 * dNorm).toFixed(3)})`);
        grad.addColorStop(1, "rgba(250, 204, 21, 0)");
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const cx = padLeft + (i + 0.5) * slotW;
      const dNorm = densidad[i] / maxDens;
      const cy = padTop + plotH - dNorm * (plotH * 0.78) - 6;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = "rgba(253, 224, 71, 0.85)";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Contra-fórmula (cresta de ceros) en cian/azul eléctrico
    ctx.beginPath();
    for (let i = 0; i < 46; i++) {
      const cx = padLeft + (i + 0.5) * slotW;
      const cNorm = contraDensidad[i] / maxContra;
      const cy = padTop + plotH - cNorm * (plotH * 0.78) - 6;
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.strokeStyle = "rgba(56, 189, 248, 0.92)";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Leyenda compacta arriba
    ctx.font = "10px sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(253, 224, 71, 0.95)";
    ctx.fillText("— Gaussiana (aciertos)", padLeft + 4, 12);
    ctx.fillStyle = "rgba(56, 189, 248, 0.95)";
    ctx.fillText("┄ Contra-gaussiana (ceros)", padLeft + 132, 12);
  } else {
    ctx.fillStyle = "#64748b";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Cargá mañanas o importá historial hasta 29/11", width / 2, padTop + plotH / 2);
  }

  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  [1, 6, 11, 17, 22, 28, 33, 39, 44, 46].forEach((pos) => {
    const cx = padLeft + (pos - 0.5) * slotW;
    ctx.fillText(String(pos), cx, height - 8);
  });
  } catch (_) {}
}

function construirGrillaAtrasos() {
  const grid = document.getElementById("grilla-atrasos");
  if (!grid) return;
  let html = "";
  for (let id = 1; id <= 46; id++) {
    html += `
      <label class="asist-check">
        <input type="checkbox" value="${id}" class="chk-atr" />
        <span><strong>${id}</strong></span>
      </label>
    `;
  }
  grid.innerHTML = html;
}

function manejarSubmitAtrasos(e) {
  e.preventDefault();
  const fechaVal = document.getElementById("inp-fecha-atrasos").value || ultimaFechaManana || CORTE_MAX_FECHA;
  const txtIds = document.getElementById("inp-ids-atrasos").value.trim();
  const checked = Array.from(document.querySelectorAll(".chk-atr:checked")).map((c) => Number(c.value));
  const idsSet = new Set(checked);

  if (txtIds) {
    txtIds.split(/[,;\s]+/).forEach((tok) => {
      const n = Number(tok.replace("#", "").trim());
      if (Number.isInteger(n) && n >= 1 && n <= 46) idsSet.add(n);
    });
  }

  const posiciones = aplicarJornadaManana(fechaVal, Array.from(idsSet), true);
  guardarEstado();
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();

  document.querySelectorAll(".chk-atr").forEach((c) => { c.checked = false; });
  document.getElementById("inp-ids-atrasos").value = "";
  document.getElementById("msg-atrasos").textContent =
    `Mañana ${fechaVal} aplicada (${idsSet.size} pres.). Puestos de atraso marcados: ${posiciones.map((p) => p + "°").join(", ") || "ninguno"}.`;
}

function manejarImportarHistorialJson(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(String(ev.target.result || "{}"));
      const rawList = Array.isArray(parsed)
        ? parsed
        : (Array.isArray(parsed.jornadas) ? parsed.jornadas : []);

      // Filtrar solo registros hasta el 29 de noviembre (CORTE_MAX_FECHA)
      const filtrados = rawList
        .filter((r) => r && r.fecha && String(r.fecha).slice(0, 10) <= CORTE_MAX_FECHA)
        .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));

      if (!filtrados.length) {
        document.getElementById("msg-atrasos").textContent =
          `No se encontraron jornadas hasta ${CORTE_MAX_FECHA} en el JSON.`;
        return;
      }

      inicializarAtrasosCero();
      historialBrumaAtrasos = [];

      filtrados.forEach((rec) => {
        const mananaArr = Array.isArray(rec.manana)
          ? rec.manana
          : (Array.isArray(rec.asistentes) ? rec.asistentes : []);
        aplicarJornadaManana(String(rec.fecha).slice(0, 10), mananaArr, true);
      });

      guardarEstado();
      renderizarListaAtrasos();
      renderizarBrumaAtrasos();
      document.getElementById("msg-atrasos").textContent =
        `Importadas ${filtrados.length} jornadas de mañana hasta ${CORTE_MAX_FECHA}.`;
    } catch (err) {
      document.getElementById("msg-atrasos").textContent = `Error al leer JSON: ${err.message}`;
    } finally {
      e.target.value = "";
    }
  };
  reader.readAsText(file, "utf-8");
}

function reiniciarTodoAtrasos() {
  aplicarEstadoPrecargado2911();
  guardarEstado();
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();
  document.getElementById("msg-atrasos").textContent = "Restaurado al corte del 2026-11-29 (200 mañanas).";
}

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

function manejarClickInstalar() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.finally(() => {
      deferredInstallPrompt = null;
    });
    return;
  }
  const helpBox = document.getElementById("install-help");
  const helpText = document.getElementById("install-help-text");
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  helpText.textContent = isIOS
    ? "En iPhone/iPad: tocá Compartir y elegí 'Agregar a inicio'."
    : "Abrí el menú del navegador (⋮) y tocá 'Instalar aplicación' o 'Agregar a la pantalla principal'.";
  helpBox.classList.remove("hidden");
}

document.getElementById("btn-toggle-carga").addEventListener("click", () => {
  document.getElementById("panel-carga").classList.toggle("hidden");
});
document.getElementById("form-carga-atrasos").addEventListener("submit", manejarSubmitAtrasos);
document.getElementById("inp-json-hist").addEventListener("change", manejarImportarHistorialJson);
document.getElementById("btn-reset-atrasos").addEventListener("click", reiniciarTodoAtrasos);
document.getElementById("btn-instalar").addEventListener("click", manejarClickInstalar);
document.getElementById("btn-cerrar-help").addEventListener("click", () => {
  document.getElementById("install-help").classList.add("hidden");
});

document.getElementById("btn-win-2").addEventListener("click", () => {
  ventanaBruma = 2;
  ["btn-win-2", "btn-win-3", "btn-win-5"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 0);
  });
  renderizarBrumaAtrasos();
});
document.getElementById("btn-win-3").addEventListener("click", () => {
  ventanaBruma = 3;
  ["btn-win-2", "btn-win-3", "btn-win-5"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 1);
  });
  renderizarBrumaAtrasos();
});
document.getElementById("btn-win-5").addEventListener("click", () => {
  ventanaBruma = 5;
  ["btn-win-2", "btn-win-3", "btn-win-5"].forEach((id, i) => {
    document.getElementById(id).classList.toggle("active", i === 2);
  });
  renderizarBrumaAtrasos();
});

document.getElementById("btn-view-cloud").addEventListener("click", () => {
  vistaBruma = "cloud";
  document.getElementById("btn-view-cloud").classList.add("active");
  document.getElementById("btn-view-hbar").classList.remove("active");
  renderizarBrumaAtrasos();
});
document.getElementById("btn-view-hbar").addEventListener("click", () => {
  vistaBruma = "hbar";
  document.getElementById("btn-view-hbar").classList.add("active");
  document.getElementById("btn-view-cloud").classList.remove("active");
  renderizarBrumaAtrasos();
});

window.addEventListener("resize", () => {
  if (vistaBruma === "cloud") renderizarBrumaAtrasos();
});

async function iniciarAtrasos() {
  try {
    const res = await fetch("nombres_46.json", { cache: "no-store" }).catch(() => null);
    if (res && res.ok) {
      const arr = await res.json();
      arr.forEach((x) => { nombresMap[x.id] = x.nombre; });
    }
  } catch (_) {}

  cargarEstado();
  construirGrillaAtrasos();
  const inpFecha = document.getElementById("inp-fecha-atrasos");
  if (inpFecha) inpFecha.value = ultimaFechaManana || CORTE_MAX_FECHA;
  renderizarListaAtrasos();
  renderizarBrumaAtrasos();
}

iniciarAtrasos();
atrasos_sw_v10.js (subirlo como sw.js): 


atrasos_sw_v10
const CACHE_NAME = "contadora-atrasos-46-v10";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./atrasos_app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return res;
      })
      .catch(() => caches.match(event.request))
  );
