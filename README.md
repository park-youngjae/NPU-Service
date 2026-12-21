# NPU Nowcasting Explorer v0.4

GPU와 NPU의 예측 결과를 나란히 보는 정적 웹사이트입니다. 기존 GitHub 저장소에 파일을 올리고 GitHub Pages를 켜면 사용할 수 있습니다.

## 화면 구성

- **GPU FP32 · NPU · Difference map `|NPU − GPU|`**를 가로 세 화면으로 표시합니다.
- 세 화면을 **하나의 MP4**에 담아 같은 프레임으로 재생합니다.
- **3개 사례 × 2개 모델**을 선택할 수 있습니다.
- 원본 자료의 **예측 step 5·10·15·20**을 각각 **1.5초**씩 표시하고, 6초 영상을 반복합니다.
- 재생·일시정지, 속도 조절, step 선택, 전체 화면을 지원합니다.
- MP4와 원본 PNG를 내려받고, 성능·조건 탭에서 참고 정보를 확인할 수 있습니다.

현재 패키지에는 사례별 날짜·시간 정보가 포함되어 있지 않아 **사례 선택**으로 조회합니다. 제공된 결과를 재생하는 사이트이며, 서버에서 GPU/NPU 추론을 실행하거나 새로운 예측 결과를 생성하지 않습니다.

이 패키지는 총 **36개 파일**이며, 각 파일은 GitHub 웹 업로드 한도인 25 MiB보다 작습니다.

## GitHub에 올리기

1. ZIP을 압축 해제하고 `NPU_Nowcasting_Explorer_v0.4_GitHub_WEB` 폴더를 엽니다.
2. 기존 저장소의 `main` 브랜치에서 **Add file → Upload files**를 누릅니다.
3. 이 폴더 **안의 파일과 하위 폴더**를 모두 올립니다. 저장소 최상위에 `index.html`이 있어야 합니다.
4. **Commit changes**로 저장합니다. 새 브랜치로 저장했다면 Pull request를 만들어 `main`에 병합합니다.
5. **Settings → Pages**에서 **Deploy from a branch → main → /(root) → Save**를 선택합니다.
6. 배포가 끝나면 같은 화면의 **Visit site**를 누릅니다.

**ZIP 자체나 바깥 폴더를 올리지 마세요.** 파일 업로드와 Pages 설정은 [GitHub 파일 업로드 안내](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository), [게시 소스 설정 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)를 따릅니다.

이전 버전용 `.github/workflows/deploy.yml`이 별도로 Pages를 배포한다면, 업로드 전에 **그 이전 배포 워크플로만 중지**하세요. 자세한 순서와 확인 사항은 [GitHub 웹 업로드 안내](docs/GITHUB_WEB_UPLOAD_KO.md)에 있습니다.

## 업로드할 구성

| 위치 | 내용 |
| --- | --- |
| `index.html` | 사이트 시작 화면 |
| `assets/` | 화면 코드, 영상, 이미지, 데이터 |
| `docs/` | 업로드·자료 안내 |
| `README.md` | 이 안내 |

이 패키지는 정적 파일로 구성되어 있어 별도 설치, Node 명령, 테스트 실행이 필요 없습니다. GitHub Pages는 [공개 저장소에서 GitHub Free로 사용할 수 있습니다](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site). 비공개 저장소의 지원 여부는 계정 요금제에 따라 다릅니다.
