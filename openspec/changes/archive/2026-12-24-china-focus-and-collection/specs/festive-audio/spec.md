# Spec Delta

## Purpose

为「中国区域投放、区域外收取」补充独立收取音效，使投放与收取在听觉上可区分，同时继续满足本地合成、默认静音、音量安全与既有音效不回归的约束。

## ADDED Requirements

### Requirement: 收取音效与投放音效区分

系统 MUST 提供收取音效 `nyeCues.collect` 与 `RadarAudio.collect()`，以短促金属 / 铜钱质感与投放音效区分。财神飞抵中国区域城市（`kind === 'deliver'`）时 MUST 播放 `bells()`；飞抵区域外城市（`kind === 'collect'`）时 MUST 播放 `collect()`。收取音效 MUST 继续由浏览器本地合成，MUST NOT 引入外部音频地址，所有音色的音量 MUST 不超过 `0.32`，默认静音与开关语义 MUST 不变，既有 `ping`、`chime`、`fanfare`、`bells` MUST 保持可用。

#### Scenario: 飞抵中国区域城市播放投放音效
- **WHEN** 音效已开启且财神飞抵中国区域城市
- **THEN** 播放既有 `bells()` 投放音效

#### Scenario: 飞抵区域外城市播放收取音效
- **WHEN** 音效已开启且财神飞抵东京或巴黎等区域外城市
- **THEN** 播放新的 `collect()` 金属质感收取音效，与 `bells()` 音色不同

#### Scenario: 音效关闭时保持静音
- **WHEN** 音效开关保持默认关闭或访客关闭音效后财神飞抵区域外城市
- **THEN** 不创建 `AudioContext`、不播放声音、不发起外部音频请求
