# 자료 출처와 해석 범위

NPU Nowcasting Explorer v0.5 · 2026-12-21

이 사이트는 제공된 연구 결과를 실제 SEVIR 지역 지도 위에 재생하는 정적 예보 모니터입니다. 화면의 REPLAY는 저장자료 재생을 뜻합니다. 화면의 역사적 UTC 시각은 현재 날씨나 추론 실행 시각이 아닙니다.

## 1. 이번 버전의 입력 자료

- 기존 패키지 `NPU_Nowcasting_Explorer_v0.3.1_GitHubPages_READY.zip`의 원본 실험 그림 6개와 프레임 크롭을 사용했습니다. 원본 그림은 Large/Compact 두 모델의 Validation 사례 0·2·4입니다.
- v0.4의 사이트 구성과 `assets/data.js`의 문헌 전사값 및 조건 조회 결과를 유지했습니다. 문헌 기준은 SUSCOM 본문 및 보충자료 revision 7, 2026-12-06입니다.
- v0.5에서는 공식 SEVIR 카탈로그의 해당 3개 VIL 행과 공개 원본 관측을 추가로 확인했습니다. 좌표·시각·남북 방향 확인에만 사용했습니다.
- 지도는 Natural Earth의 실제 지리 자료를 해당 SEVIR 투영 범위에 맞춰 만들었습니다. 타일 서버나 API 키 없이 사이트에 포함된 파일로 표시합니다.
- `SUSCOM_Supplementary_Data_261206.zip`, 원래의 GPU/NPU 예측 배열과 원본 실험 CSV는 확보하지 않았습니다.

논문: *Quality-Constrained Selection of GPU and NPU Configurations for Energy-Efficient Precipitation Nowcasting* — Young-Jae Park, Kwangwoon University. 2026-12-06 자료의 상태는 Submitted입니다. 이후 심사·출판 상태를 확인한 것은 아닙니다.

SEVIR: Veillette, Samsi, and Mattioli, NeurIPS 2020. [공식 데이터 정보](https://registry.opendata.aws/sevir/), [공식 저장소](https://github.com/MIT-AI-Accelerator/eie-sevir). 실험 그림은 연구자가 제공한 PNG입니다. 지도: [Natural Earth / public domain](https://www.naturalearthdata.com/about/terms-of-use/).

## 2. 예보 지도와 영상의 의미

| 항목 | 의미 |
| --- | --- |
| GPU FP32 / NPU | 원본 그림의 해당 행을 재색상화한 지도 영상 |
| Difference | 원본 그림의 장치 간 절댓값 차이 행을 재색상화한 지도 영상 |
| 지도 영역 | 공식 SEVIR 좌표에 따른 384 × 384 km 영역, 구면 LAEA 투영 |
| 방향 | 원본 VIL과 대조하여 세 영상을 함께 상하 반전, 투영 북쪽을 위로 표시 |
| 두 가지 보기 | 레이더 색상 / 같은 표시 강도 수준을 연결한 등치선 |
| 단계 | 원본의 t+5, t+10, t+15, t+20만 재생 |
| 시각 | 2019-01-02 00:37:55 / 01:02:55 / 01:27:55 / 01:52:55 UTC |
| 예측 기준·lead | 입력 window 해석으로 재구성한 00:12:55 UTC와 +25 / +50 / +75 / +100분 |
| 동기화 | GPU·NPU·Difference를 하나의 MP4 프레임으로 합성 |
| 반복 | 각 그림 1.5초, 총 6초. 30fps의 중간 영상 프레임은 같은 그림을 반복 |
| 표시 범위 | VIL 0–1 / Difference 0–0.01에 대응하는 근사 색상값. mm/h·dBZ가 아님 |

과거 대상 시각은 원본 관측과의 대응으로 확인했고, 예측 기준 시각과 lead는 입력 5개 → 예측 20개인 window 0의 해석에 따라 재구성했습니다. 카탈로그의 이벤트 기준 시각을 추론 시작 시각으로 사용하지 않았습니다. 구체적인 조건·좌표·대조 기록은 [지도와 시각 확인 기록](MAP_AND_TIME_PROVENANCE.md)에 있습니다.

새 색상과 등치선은 **제공된 PNG의 표시용 재표현**입니다. 원시 예측값을 복원한 자료가 아닙니다. 낮은 표시 강도를 투명하게 하되 모든 모델·사례·시점에 고정된 매핑을 적용합니다. 없는 중간 예측 단계나 풍향 벡터를 생성하지 않았습니다.

Difference는 기존 차이 행을 사용합니다. 색칠된 GPU와 NPU 그림을 다시 빼서 계산하지 않았습니다. 장치 사이의 출력 차이는 Ground truth에 대한 예측 오차와 다릅니다. 0.01은 표시 상한이며, 전체 자료의 관측 최댓값이나 정확도 보증값이 아닙니다.

MP4는 압축된 표시본이며, 일시정지·호환 재생용 PNG spritesheet와 WebP poster는 손실 없이 저장한 표시본입니다. 원래 예측 배열의 정밀도를 보존하는 수치 자료라는 뜻은 아닙니다. 이 이미지에서 새 MAE·CSI 등을 계산하지 않습니다.

세 사례 모두 q=219 Ground truth support가 0이므로 극한 강수 탐지 성공 사례로 해석하지 않습니다. 원본 전체 그림 6개는 `assets/images/`에 그대로 보관했습니다.

## 3. 성능·조건 조회의 출처

| 데이터 | 기존 패키지의 문헌 출처 | 표시 범위 |
| --- | --- | --- |
| 10개 구성의 카드 에너지와 처리시간 | 본문 Table 2, p.14 | 5회 측정 평균 total card J/forecast, 표본 SD, 평균 ms/forecast. 인쇄된 표의 반올림 값입니다. |
| 품질 조건 조회 | 보충 Tables S2/S3, pp.3–4; 본문 Table 4, Figure 2 | All-policies의 적격 14행과 대응 Raw 결과. 나머지 31개 시나리오는 All-policies에서도 적격 없음. 총 45×2=90개 범주형 조회입니다. |
| Compact NPU Validation 수치 | 본문 Table 5, p.17 | q=160/181, Raw/G/GL의 pooled late POD/FAR. 다른 값은 비워 둡니다. |
| 평균 처리량 조건 조회 | 본문 Table 6, p.20 및 pp.20–21 설명 | 54/60/100/120/149 forecasts/s의 5개 조건과 각 45개 시나리오의 선택 결과. 원래 720행 CSV가 아닙니다. |
| TensorRT FP16 Test 수치 | 보충 Table S22, p.30 | GPU 구성·시나리오의 보고된 Test POD/FAR. NPU Test에 대입하지 않습니다. |
| 정성적 비교 그림 | 보충 Figures S4–S9, pp.20–25 및 제공된 원본 PNG | Validation 사례 0·2·4, Large와 Compact 모델 |

조건 조회는 본문과 보충표에서 재구성한 결과입니다. 원본 보충 CSV를 읽은 결과와 구분합니다. 정책을 새로 적합하거나 임의의 조건으로 외삽하지 않습니다.

- `NPU_reconstructed_quality_lookup_90.csv`는 **재구성한 90행 조회표**입니다. 원래의 `unified_selection_90.csv` 또는 원본 보충 데이터 파일이 아닙니다.
- 개별 NPU Test POD/FAR 등 없는 수치는 0으로 채우지 않습니다. CSV에는 빈칸, 화면에는 자료 없음으로 표시합니다.
- 논문에서 보고된 Test 조건 통과와 개별 수치 제공 여부는 별개입니다. 보고된 적격 품질 24행과 GPU 처리량 선택 14행은 독립 실험 개수로 해석하지 않습니다.
- 원고에 언급된 8개 처리량 하한 및 2개 처리량 규칙 전체를 복원하지 않습니다. 현재 자료가 뒷받침하는 5개 평균 처리량 조건만 제공합니다.
- 품질·처리량 시나리오 격자는 원래 Test 결과를 살펴본 뒤 구성된 탐색적 분석입니다. 독립적인 사전등록 검증으로 주장하지 않습니다.
- 조회표의 전체 평가 결과를 영상에 표시된 세 사례만의 지표로 해석하지 않습니다.

## 4. 측정 단위와 장치 범위

GPU는 NVIDIA Quadro RTX 8000, NPU는 Rebellions ATOM PLUS (RBLN-CA22)입니다. NPU 내부 산술 정밀도는 분류되지 않았으므로 임의로 FP16/INT8 등으로 표시하지 않습니다.

카드 에너지는 지속 부하·batch 1 조건의 가속기 카드 측정값입니다. 서버 전체 전력이나 저부하 운영 비용이 아닙니다. 처리시간 평균은 p95 요청 지연이나 실제 서비스 수준 보장이 아닙니다. 컴파일, 디스크 I/O 및 서버 전체 에너지는 이 비교 범위 밖입니다. 표의 SD는 5회 측정의 표본표준편차이며 신뢰구간과 구분합니다.

q는 SEVIR의 encoded VIL bin이며 mm/h 또는 dBZ로 해석하지 않습니다.

## 5. 공개 패키지 범위

패키지는 사이트 코드·표시용 미디어·원본 실험 그림·선택된 공개 카탈로그 행·지도 자산·안내 문서로 구성됩니다. 원고 PDF, 비공개 압축파일, 계정 정보, 원본 GPU/NPU 예측 배열과 telemetry, 전체 SEVIR 원시 관측은 포함하지 않습니다.

`assets/data.js`는 기존 측정 전사와 조건 조회, `assets/case_catalog.js`는 지도·시각, `assets/media_manifest.json`은 새 미디어의 생성 조건과 해시를 기록합니다. 원본 그림은 자료 안내 탭 또는 원본 보기 버튼으로 열 수 있습니다.
