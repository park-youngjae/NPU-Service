# 자료 출처와 해석 범위

NPU Nowcasting Explorer v0.4 · 2026-12-21

이 사이트는 제공된 연구 그림과 문헌 전사값을 재생·조회하는 정적 사이트입니다. 현재 날씨의 관측·예측이나 GPU/NPU 서버 추론을 수행하지 않습니다.

## 1. 이번 버전의 입력 자료

- 직접 사용한 패키지: `NPU_Nowcasting_Explorer_v0.3.1_GitHubPages_READY.zip`.
- 패키지의 원본 그림 6개와 기존 프레임 크롭을 사용합니다. 원본 그림은 두 모델(Large/Compact)에 대한 같은 Validation 사례 0·2·4입니다.
- 기존 `assets/data.js`의 문헌 전사값과 조건 조회 결과를 그대로 유지합니다.
- 기존 자료의 문헌 기준은 SUSCOM 본문 및 보충자료 revision 7, 2026-12-06입니다. 이전 패키지의 출처 기록에 따르면 두 PDF 및 연구자가 제공한 원본 PNG가 기준 자료입니다.
- `SUSCOM_Supplementary_Data_261206.zip`과 원래의 전체 예측 배열·원본 CSV는 제공되지 않았습니다. 그 파일을 가져오거나 읽은 것으로 표시하지 않습니다.

논문: *Quality-Constrained Selection of GPU and NPU Configurations for Energy-Efficient Precipitation Nowcasting* — Young-Jae Park, Kwangwoon University. 2026-12-06 자료에 기록된 상태는 Submitted입니다. 이후 심사·출판 상태를 확인한 것은 아닙니다.

SEVIR attribution: Veillette, Samsi, and Mattioli, NeurIPS 2020. 데이터 정보: <https://registry.opendata.aws/sevir/>. 실험 그림은 연구자가 제공한 PNG입니다.

## 2. 세 화면 영상의 정확한 의미

| 항목 | 의미 |
| --- | --- |
| GPU FP32 | 원본 그림의 GPU FP32 행 |
| NPU | 원본 그림의 NPU 행 |
| Difference | 원본 그림의 `\|NPU − GPU\|` 행 |
| 재생 단계 | 원본 그림에 실제 수록된 t+5, t+10, t+15, t+20 |
| 재생 길이 | 각 단계를 1.5초 유지한 6초 반복 영상 |
| 동기화 | 세 패널을 한 MP4 프레임에 합쳐 같은 단계로 표시 |
| VIL 표시 범위 | 정규화된 0–1 |
| Difference 표시 범위 | 0–0.01 |
| 원본 범위 | Validation, window 0, 동일 세 사례 × 두 모델 |

`t+`는 예측 단계이며 분 단위가 아닙니다. 정확한 관측 시각 메타데이터가 없어 날짜·시간 조회 대신 검증된 사례 ID를 선택합니다. 사례 ID 접두어에서 임의로 날짜를 확정하지 않습니다.

전체 20개 예측 단계 중 그림에 있는 4개만 재생합니다. 없는 중간 단계는 생성·보간하지 않았습니다. 같은 그림을 유지하는 영상 프레임은 시간상 새 예측 결과가 아닙니다.

GPU/NPU/Difference 원본 크롭은 512×512 픽셀로 최근접 확대하여 나란히 배치합니다. 화면용 PNG spritesheet와 lossless WebP poster는 확대·배치한 그림이고, MP4는 H.264 압축 표시본입니다. 과학적 수치나 MAE를 이 렌더링·압축된 RGB 이미지에서 계산하지 않습니다.

Difference는 기존 그림에 있는 차이 행을 사용합니다. GPU와 NPU의 색칠된 PNG를 다시 빼서 계산한 값이 아닙니다. 장치 사이 출력 차이는 Ground truth에 대한 예측 오차와 다릅니다. 범례의 0.01은 표시 상한이지 전체 데이터에서의 관측 최댓값이나 정확도 보증값이 아닙니다.

세 사례 모두 q=219 Ground truth support가 0이며, 극한 강수 탐지 성공 사례로 해석하지 않습니다. Ground truth를 포함한 원본 전체 그림 6개는 `assets/images/`에 있습니다.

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

이 패키지는 사이트 코드·표시용 미디어·원본 실험 그림·안내 문서로 구성됩니다. 원고 PDF, 비공개 압축파일, 계정 정보, 원본 예측 배열이나 원본 telemetry는 포함하지 않습니다.

측정 전사와 조건 조회 코드는 `assets/data.js`, 보조 탭 구현은 `assets/secondary.js`에 있습니다. 원본 그림이 필요하면 연구 정보 탭에서 열 수 있습니다. 웹사이트 게시만으로 이 기록 자료에 새로운 관측 시각이나 실시간 추론 기능이 추가되는 것은 아닙니다.
