# 夏梅老师口播剪辑 Skill

[下载最新版 ZIP](https://github.com/super559-hub/video-production-skills/archive/refs/heads/main.zip) · [查看制作规范](xiamei-video-editor/SKILL.md)

## v0.2.1

- 每个主题交付一条竖屏口播和三款 1080×1440 封面。正片保留双语字幕和连续动画画板，默认不添加音效。
- 封面从干净的人物原片取帧，去掉画板、B-roll、黑边和字幕。顶部渐暗，左上三行思源宋体 Heavy，白字 114 像素，薄荷青重点 136 像素。
- 指定标题时，首款保留原话，只调整标点和断行。其余两款围绕同一个观点，交付前按手机缩略图检查。

## 在 Codex 中使用

1. 解压 ZIP，找到包含 SKILL.md 的 xiamei-video-editor 文件夹。
2. 将整个文件夹复制到 ~/.codex/skills/ 下，保留内部目录结构。
3. 在新对话中附上本地素材，输入以下指令。

    用 $xiamei-video-editor 剪这批口播，按主题分组，每条给我三个封面。

## 制作环境

需要 Python 3、支持 libass、drawtext 和 libx264 的 FFmpeg，以及兼容 Canvas 的渲染环境。字体需自行准备。每期须按照实际讲述调整画板内容、入场时间和人物构图。

安装包只含说明、制作规范、脚本和模板，不含学生原片、声纹或成片。
