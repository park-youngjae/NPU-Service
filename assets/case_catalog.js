/* 공식 SEVIR 카탈로그와 원본 관측 대응에 근거한 시각·위치. */
window.NPU_GEO = {
  "version": "0.5",
  "source": "https://github.com/MIT-AI-Accelerator/eie-sevir/blob/master/CATALOG.csv",
  "projection_description": "SEVIR Lambert azimuthal equal-area; sphere radius6370997 m",
  "registration_note": "Official VIL samples matched the archived figure Ground truth at indices9,14,19,24. North-up display vertically flips the original figure panels. Forecast reference is inferred from the t+step labels and the matched 5-minute grid.",
  "cases": {
    "2": {
      "event_id": "R19010201527432",
      "case_number": 2,
      "region_ko": "미국 걸프 연안",
      "region_en": "Mississippi · Alabama · Florida",
      "country": "미국",
      "event_time_utc": "2019-01-02T01:52:55Z",
      "reference_time_utc": "2019-01-02T00:12:55Z",
      "reference_time_kind": "derived from documented lead steps, matched raw frame indices and 5-minute catalog grid; not an inference execution timestamp",
      "steps": [
        5,
        10,
        15,
        20
      ],
      "lead_minutes": [
        25,
        50,
        75,
        100
      ],
      "valid_times_utc": [
        "2019-01-02T00:37:55Z",
        "2019-01-02T01:02:55Z",
        "2019-01-02T01:27:55Z",
        "2019-01-02T01:52:55Z"
      ],
      "raw_vil_indices": [
        9,
        14,
        19,
        24
      ],
      "center_lon": -87.31624631168373,
      "center_lat": 30.309841797882903,
      "extent_m": [
        832999.9999999998,
        -989999.9999999997,
        1217000.0,
        -605999.9999999997
      ],
      "width_km": 384,
      "height_km": 384,
      "proj": "+proj=laea +lat_0=38 +lon_0=-98 +units=m +a=6370997.0 +ellps=sphere ",
      "catalog_corners": {
        "llcrnrlat": 28.760442333268394,
        "llcrnrlon": -89.46712331514411,
        "urcrnrlat": 31.81088481857612,
        "urcrnrlon": -85.0851152662021
      },
      "basemap_credit": "Natural Earth public-domain geographic data"
    },
    "0": {
      "event_id": "R19010201527419",
      "case_number": 0,
      "region_ko": "텍사스 · 멕시코",
      "region_en": "Texas · Coahuila",
      "country": "미국 / 멕시코",
      "event_time_utc": "2019-01-02T01:52:55Z",
      "reference_time_utc": "2019-01-02T00:12:55Z",
      "reference_time_kind": "derived from documented lead steps, matched raw frame indices and 5-minute catalog grid; not an inference execution timestamp",
      "steps": [
        5,
        10,
        15,
        20
      ],
      "lead_minutes": [
        25,
        50,
        75,
        100
      ],
      "valid_times_utc": [
        "2019-01-02T00:37:55Z",
        "2019-01-02T01:02:55Z",
        "2019-01-02T01:27:55Z",
        "2019-01-02T01:52:55Z"
      ],
      "raw_vil_indices": [
        9,
        14,
        19,
        24
      ],
      "center_lon": -99.87619299554224,
      "center_lat": 29.53194256130323,
      "extent_m": [
        -374000.00000000006,
        -1131000.0000000002,
        9999.999999996651,
        -746999.9999999994
      ],
      "width_km": 384,
      "height_km": 384,
      "proj": "+proj=laea +lat_0=38 +lon_0=-98 +units=m +a=6370997.0 +ellps=sphere ",
      "catalog_corners": {
        "llcrnrlat": 27.750483018824053,
        "llcrnrlon": -101.7867054346728,
        "urcrnrlat": 31.27816140367907,
        "urcrnrlon": -97.89495485185672
      },
      "basemap_credit": "Natural Earth public-domain geographic data"
    },
    "4": {
      "event_id": "R19010201527434",
      "case_number": 4,
      "region_ko": "텍사스 · 루이지애나",
      "region_en": "Texas · Louisiana",
      "country": "미국",
      "event_time_utc": "2019-01-02T01:52:55Z",
      "reference_time_utc": "2019-01-02T00:12:55Z",
      "reference_time_kind": "derived from documented lead steps, matched raw frame indices and 5-minute catalog grid; not an inference execution timestamp",
      "steps": [
        5,
        10,
        15,
        20
      ],
      "lead_minutes": [
        25,
        50,
        75,
        100
      ],
      "valid_times_utc": [
        "2019-01-02T00:37:55Z",
        "2019-01-02T01:02:55Z",
        "2019-01-02T01:27:55Z",
        "2019-01-02T01:52:55Z"
      ],
      "raw_vil_indices": [
        9,
        14,
        19,
        24
      ],
      "center_lon": -93.69538537584293,
      "center_lat": 29.85259452595145,
      "extent_m": [
        223999.99999999892,
        -1087999.9999999993,
        607999.999999999,
        -703999.9999999991
      ],
      "width_km": 384,
      "height_km": 384,
      "proj": "+proj=laea +lat_0=38 +lon_0=-98 +units=m +a=6370997.0 +ellps=sphere ",
      "catalog_corners": {
        "llcrnrlat": 28.180066591212,
        "llcrnrlon": -95.72272996494692,
        "urcrnrlat": 31.48368581115079,
        "urcrnrlon": -91.59199762902844
      },
      "basemap_credit": "Natural Earth public-domain geographic data"
    }
  }
};
