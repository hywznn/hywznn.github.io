---
title: 낙상 감지 모델이 놓친 8개 구간을 다시 봤다
date: 2026-06-17
written: 2026-12-18
description: Peter Anchor에서 감지한 낙상 구간이 늘었을 때 실제로 놓치던 낙상까지 잡아낸 건지 원본 기록을 따라가 봤다
summary:
  - 판정 기준을 50점에서 30점으로 낮추자 낙상으로 분류한 구간이 45개 중 37개에서 43개로 늘었다
  - 추가로 잡은 여섯 구간 중 다섯 개는 왼쪽으로 한 번 넘어진 기록에서 나왔다
  - 원본으로 다시 세면 두 기준 모두 같은 낙상 다섯 건을 잡았고 30점에서는 앉을 때 오탐만 두 구간 늘었다
chart: fall-threshold
categories: [트러블슈팅]
tags: [시계열, 모델 검증, Python]
---

## 문제

위 그래프에서 50점을 골라 보면 뒤로 넘어진 기록의 여섯 번째 칸이 비어 있다  
양옆 구간은 98점대와 65점대로 기준을 넘겼는데 [가운데 구간만 46점대](https://github.com/hywznn/peter-anchor-risk-modeling/blob/1410f61a65270f658b43d6da930213ab532d2c35/outputs/rocket_imu_model_metrics.json#L191-L193)에 머물렀다  
30점으로 낮추면 빈칸은 채워지는데 낙상도 한 번 더 잡아낸 걸까

## 원인

[원본에서 여섯 번째 구간](https://github.com/hywznn/peter-anchor-risk-modeling/blob/1410f61a65270f658b43d6da930213ab532d2c35/data/real_imu_fall_detection_windows.csv#L87-L89)을 찾아보니 센서값 250번부터 349번까지가 들어 있었다  
[100개씩 묶고 50개씩 옮겨 가며](https://github.com/hywznn/peter-anchor-risk-modeling/blob/1410f61a65270f658b43d6da930213ab532d2c35/src/fetch_real_data.py#L231-L265) 잘라서 앞의 절반은 왼쪽 칸과 뒤의 절반은 오른쪽 칸과 겹친다  
세 칸에 서로 다른 점수가 찍혔어도 모두 한 번 넘어질 때 나온 값이다

## 해결

내가 찾고 싶었던 건 50점에서는 아홉 구간을 다 놓쳤다가 30점으로 낮춰서야 잡힌 기록이었다  
그래서 [교차 검증 점수](https://github.com/hywznn/peter-anchor-risk-modeling/blob/1410f61a65270f658b43d6da930213ab532d2c35/outputs/rocket_imu_model_metrics.json)를 원본 파일별로 묶고 한 구간이라도 기준을 넘긴 파일은 한 번만 셌다  
일상 동작도 같은 방식으로 묶으면 오탐이 늘어난 구간이 어느 동작에 몰렸는지 볼 수 있다

## 결과

낙상 기록 다섯 개에서 각각 최고점을 뽑으니 그중 가장 낮은 값도 85점대였다  
이미 50점에서 다섯 번을 모두 감지했으니 기준을 낮춰도 새로 잡을 낙상은 없었다  
대신 앉는 동작에서 32점대와 45점대였던 두 구간이 낙상으로 바뀌면서 오탐이 9개에서 11개로 늘었다

## 기준을 10점까지 낮춰 봤다

그래도 30점에서 끝까지 비어 있는 두 칸이 남았다  
뒤로 넘어진 기록의 세 번째 구간은 2점대였고 왼쪽으로 넘어진 기록의 여섯 번째 구간은 5점대였다  
10점까지 내려도 이 두 칸은 그대로였다

일상 동작 쪽은 달랐다  
30점에서 계단 오르기와 앉기에만 있던 오탐이 뛰기와 스텝 밟기와 점프에서도 나왔다  
일상 동작 72개 구간 중 낙상으로 잘못 분류한 구간은 11개에서 20개로 늘었다

이 자료만 보면 10점으로 낮출 이유가 없다  
다만 다섯 번의 낙상을 모두 한 번씩 잡았다는 사실만으로 50점이면 충분하다고 말하기도 어렵다  
원본 하나에서 잘라 낸 아홉 구간에는 모두 같은 라벨을 붙였다  
넘어지는 순간을 잡은 건지 이미 바닥에 누워 있을 때 잡은 건지는 이 점수로 구분할 수 없다

<details>
<summary>구간과 기록을 따로 센 파이썬 코드</summary>

[모델을 검증할 때](https://github.com/hywznn/peter-anchor-risk-modeling/blob/1410f61a65270f658b43d6da930213ab532d2c35/src/train_rocket_imu_model.py#L194-L227) 원본 파일별로 학습과 평가를 나눴다  
각 구간의 예측값을 원래 행 순서대로 저장해 둔 덕에 모델을 다시 학습할 필요가 없었다  
그래프에서 50점을 고르면 예측값을 100점 만점으로 바꿔 50점 이상인 구간만 낙상으로 센다

[프로젝트 폴더](https://github.com/hywznn/peter-anchor-risk-modeling/tree/1410f61a65270f658b43d6da930213ab532d2c35)에서 아래 코드를 실행하면 기준별로 낙상 구간 수와 낙상 파일 수를 비교할 수 있다  
뒤의 두 숫자는 오탐이 난 구간 수와 해당 구간이 속한 원본 기록 수다

```python
import csv
import json
from pathlib import Path

windows = Path("data/real_imu_fall_detection_windows.csv")
metrics = Path("outputs/rocket_imu_model_metrics.json")

with windows.open(encoding="utf-8") as f:
    rows = list(csv.DictReader(f))

scores = json.loads(metrics.read_text())["out_of_fold_probabilities"]
assert len(rows) == len(scores)
pairs = list(zip(rows, scores))

for cutoff in (0.5, 0.3, 0.1):
    hits = [row for row, score in pairs if score >= cutoff]
    falls = [row for row in hits if row["fall_event"] == "1"]
    files = {row["recording_id"] for row in falls}
    false_hits = [row for row in hits if row["fall_event"] != "1"]
    false_files = {row["recording_id"] for row in false_hits}
    print(cutoff, len(falls), len(files), len(false_hits), len(false_files))
```

</details>
