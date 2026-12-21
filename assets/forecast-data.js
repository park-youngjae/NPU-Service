/* 세 지역의 관측 시각과 기존 실험 측정값 */
window.FORECAST = {
  "reference": "2019-01-02T00:12:55Z",
  "valid": [
    "2019-01-02T00:37:55Z",
    "2019-01-02T01:02:55Z",
    "2019-01-02T01:27:55Z",
    "2019-01-02T01:52:55Z"
  ],
  "minutes": [
    25,
    50,
    75,
    100
  ],
  "regions": [
    {
      "slug": "gulf-coast",
      "name": "미국 걸프 연안",
      "detail": "Mississippi · Alabama · Florida",
      "coordinates": "30.31°N · 87.32°W"
    },
    {
      "slug": "texas-louisiana",
      "name": "텍사스 · 루이지애나",
      "detail": "Texas · Louisiana",
      "coordinates": "29.85°N · 93.70°W"
    },
    {
      "slug": "rio-grande",
      "name": "텍사스 · 멕시코 접경",
      "detail": "Texas · Coahuila",
      "coordinates": "29.53°N · 99.88°W"
    }
  ]
};
window.MEASUREMENTS = [
    {model:'Large',backend:'TorchScript FP32',device:'GPU',energy:10.805056,sd:0.044046,ms:42.085},
    {model:'Large',backend:'TorchScript FP16',device:'GPU',energy:5.443899,sd:0.004627,ms:21.268},
    {model:'Large',backend:'TensorRT FP32',device:'GPU',energy:8.199170,sd:0.017879,ms:31.739},
    {model:'Large',backend:'TensorRT FP16',device:'GPU',energy:3.384203,sd:0.008780,ms:13.103},
    {model:'Large',backend:'NPU compiled',device:'NPU',energy:1.047134,sd:0.004605,ms:18.400},
    {model:'Compact',backend:'TorchScript FP32',device:'GPU',energy:4.506538,sd:0.014118,ms:17.531},
    {model:'Compact',backend:'TorchScript FP16',device:'GPU',energy:2.673022,sd:0.009404,ms:10.423},
    {model:'Compact',backend:'TensorRT FP32',device:'GPU',energy:3.189448,sd:0.007258,ms:12.341},
    {model:'Compact',backend:'TensorRT FP16',device:'GPU',energy:1.729118,sd:0.005316,ms:6.722},
    {model:'Compact',backend:'NPU compiled',device:'NPU',energy:0.483234,sd:0.001279,ms:9.628}
  ];
