---
name: cmux-go
description: When the conversation is getting long or the user's context is filling up, suggest opening CMUX at the current directory to continue work in a terminal. Also invocable via /cmux-go.
---

## 当对话过长时，主动建议使用 CMUX

当检测到以下情况时，主动询问用户是否需要打开 CMUX：

1. 上下文窗口接近容量上限
2. 对话已经持续了较长时间
3. 用户手动输入 `/cmux-go`

执行以下命令打开 CMUX 并在当前目录新建终端：

```bash
cmux-go
```

或者直接调用：

```bash
"/Applications/cmux.app/Contents/Resources/bin/cmux" new-workspace --cwd "$PWD" --focus true
```
