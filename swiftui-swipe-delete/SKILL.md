---
name: swiftui-swipe-delete
description: >-
  SwiftUI 左滑删除 / 右滑撤销删除的完整实现技能。当用户提到「左滑删除」「右滑撤销」「滑动删除」「swipe to delete」「swipe to undo」「swipe to unmark」「滑动标记删除」「滑动手势删除」「DragGesture 删除」或任何涉及 SwiftUI 滑动删除、滑动手势交互的需求时，必须使用此技能。也适用于：想在 SwiftUI 中用 DragGesture 实现左右滑动不同操作、滑动后视觉反馈（红色蒙层/icon提示）、滑动锁定垂直滚动防止冲突、滑动提交后自动弹回等场景。用户甚至在卡片的滑动、cell 的滑动交互时也应考虑此技能。
compatibility:
  - SwiftUI
  - iOS 17+
  - DragGesture
  - AVKit
  - PhotosUI
---

# SwiftUI Swipe-to-Delete & Swipe-to-Undo 技能

本技能提供一种「左滑标记删除，右滑撤销删除标记」的完整交互模式，基于 DragGesture 实现，包含视觉反馈、方向判定、滚动锁定等完整实现。

---

## 架构概览

```
┌──────────────────────────────────────────────────┐
│  1. VideoCardView (卡片视图)                       │
│     ├─ DragGesture 定义 & 处理                     │
│     ├─ 左滑：红色背景 (trash icon) + 红色蒙层       │
│     ├─ 右滑：撤销提示 + 蒙层渐退                     │
│     ├─ 偏移动画 (swipeOffset)                      │
│     └─ 方向判定 (horizontalDominant ratio)          │
│                                                   │
│  2. 父容器 (如 ImmersiveMediaFeedView)              │
│     ├─ 接收滑动锁定状态 → scrollDisabled            │
│     ├─ 提交后自动跳转下一项                          │
│     └─ 底部"左滑提示"横幅                           │
│                                                   │
│  3. Store/ViewModel (状态管理)                     │
│     ├─ pendingDeletionIDs 集合                     │
│     ├─ markPendingDeletion / removePendingDeletion  │
│     └─ deletable 权限校验                          │
│                                                   │
│  4. Layout Metrics (常量)                          │
│  5. 本地化文案                                    │
└──────────────────────────────────────────────────┘
```

---

## 关键设计决策

### 1. 方向隔离：`shouldStartHorizontalSwipe`

使用 **水平/垂直位移比率** 来判断用户意图，防止与 ScrollView 垂直滚动冲突。

- 起始阶段比率阈值：`2.2` — 水平位移必须是垂直的 2.2 倍才认定为水平滑动
- 结束阶段比率阈值：`1.8` — 提交时验证，防止轻微抖动触发

### 2. 四象限判断

| 状态 | 手势方向 | 效果 |
|------|---------|------|
| 未标记 + deletable | 左滑 (≤-34pt) | 露出红色删除背景 |
| 未标记 + deletable | 右滑 (< 36pt) | 忽略（不是撤销状态） |
| 已标记 + deletable | 右滑 (≥36pt) | 露出撤销提示 |
| 已标记 + deletable | 左滑 | 忽略（已标记状态不重新触发） |

### 3. 视觉层叠

`ZStack` 从底到顶：红色背景 → 媒体内容 → 红色蒙层 → 撤销提示
- 红色背景通过 `.offset(x: swipeOffset)` 露出的负空间展示
- 蒙层不透明度随滑动进度动态变化
- 已标记状态显示"右滑移出"胶囊提示

### 4. 滚动锁定

滑动开始时通过回调锁定父容器 `scrollDisabled`，结束后释放，防止手势冲突。

### 5. 自动弹回时序

提交后：先停留约 120-180ms 展示提交成功视觉效果 → 再动画弹回。

---

## 完整代码模板

### Step 1: 定义 Layout Metrics

```swift
import CoreGraphics

enum SwipeDeleteMetrics {
    /// 左滑最大露出宽度
    static let swipeDeleteRevealWidth: CGFloat = 128
    /// 红色删除图块大小
    static let swipeDeleteTileSize: CGFloat = 92
    /// 图块圆角
    static let swipeDeleteTileCornerRadius: CGFloat = 24
}
```

### Step 2: 本地化文案定义

在 AppCopyKey 中添加以下枚举值：

```swift
case deleteAction        // "删除" / "Delete"
case markDelete          // "加入待删除" / "Add to Queue"
case swipeLeftToMarkDelete  // "左滑加入待删除" / "Swipe left to add to queue"
case swipeRightToUnmarkDelete // "右滑移出待删除" / "Swipe right to remove"
case removeMark          // "移出待删除" / "Remove Mark"
```

### Step 3: 手势常量与状态变量

每个卡片视图需要以下属性：

```swift
// MARK: - 手势常量
private let swipeDeleteCommitThreshold: CGFloat = 112
private let swipeUnmarkRevealWidth: CGFloat = 92
private let swipeUnmarkCommitThreshold: CGFloat = 84
private let swipeGestureMinimumDistance: CGFloat = 14
private let leftSwipeStartThreshold: CGFloat = -34
private let rightSwipeStartThreshold: CGFloat = 36
private let swipeStartDominanceRatio: CGFloat = 2.2   // 起始方向判定
private let swipeEndDominanceRatio: CGFloat = 1.8     // 结束方向判定

// MARK: - 滑动状态
@State private var swipeOffset: CGFloat = 0
@State private var tracksHorizontalSwipe = false
@State private var isReportingHorizontalSwipeLock = false
```

### Step 4: 拖动条件判断

```swift
/// 是否可以左滑标记删除
private var canSwipeToMarkDeletion: Bool {
    item.isDeletable && isPendingDeletion == false
}

/// 是否可以右滑撤销删除
private var canSwipeToUnmarkDeletion: Bool {
    item.isDeletable && isPendingDeletion
}

/// 是否正在可滑动状态
private var canHandleDeletionSwipe: Bool {
    canSwipeToMarkDeletion || canSwipeToUnmarkDeletion
}
```

### Step 5: 手势定义

```swift
private var markDeletionSwipeGesture: some Gesture {
    DragGesture(minimumDistance: swipeGestureMinimumDistance, coordinateSpace: .local)
        .onChanged { value in handleMarkDeletionSwipeChanged(value) }
        .onEnded { value in handleMarkDeletionSwipeEnded(value) }
}
```

### Step 6: 方向判定逻辑

```swift
private func shouldStartHorizontalSwipe(horizontalDelta: CGFloat, verticalDelta: CGFloat) -> Bool {
    let horizontalDominant = abs(horizontalDelta) > abs(verticalDelta) * swipeStartDominanceRatio

    if canSwipeToUnmarkDeletion {
        // 右滑撤销：必须 >= 36pt 方向主导
        guard horizontalDelta >= rightSwipeStartThreshold else { return false }
        return horizontalDominant
    }

    // 左滑标记：必须 <= -34pt 方向主导
    guard horizontalDelta <= leftSwipeStartThreshold else { return false }
    return horizontalDominant
}
```

### Step 7: 滑动中处理

```swift
private func handleMarkDeletionSwipeChanged(_ value: DragGesture.Value) {
    guard canHandleDeletionSwipe else {
        setHorizontalSwipeLock(false)
        return
    }

    let horizontalDelta = value.translation.width
    let verticalDelta = value.translation.height

    if tracksHorizontalSwipe == false {
        guard shouldStartHorizontalSwipe(horizontalDelta: horizontalDelta, verticalDelta: verticalDelta) else {
            return
        }
        tracksHorizontalSwipe = true
        setHorizontalSwipeLock(true)  // 锁定垂直滚动
    }

    guard tracksHorizontalSwipe else { return }

    if canSwipeToUnmarkDeletion {
        // 右滑：限制 0 ~ revealWidth
        swipeOffset = max(0, min(swipeUnmarkRevealWidth, horizontalDelta))
    } else {
        // 左滑：限制 -revealWidth ~ 0
        swipeOffset = max(-SwipeDeleteMetrics.swipeDeleteRevealWidth, min(0, horizontalDelta))
    }
}
```

### Step 8: 滑动结束提交

```swift
private func handleMarkDeletionSwipeEnded(_ value: DragGesture.Value) {
    defer {
        tracksHorizontalSwipe = false
        setHorizontalSwipeLock(false)
    }

    guard canHandleDeletionSwipe, tracksHorizontalSwipe else {
        withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
        return
    }

    let horizontalDelta = value.translation.width
    let verticalDelta = value.translation.height

    // 结束时再次判断方向主导
    guard abs(horizontalDelta) > abs(verticalDelta) * swipeEndDominanceRatio else {
        withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
        return
    }

    if canSwipeToUnmarkDeletion {
        // 右滑撤销：>= 84pt 提交
        if horizontalDelta >= swipeUnmarkCommitThreshold {
            withAnimation(.spring(response: 0.22, dampingFraction: 0.9)) {
                swipeOffset = swipeUnmarkRevealWidth
            }
            onUnmarkDeletionBySwipe()
            // 短暂停留后弹回
            Task { @MainActor in
                try? await Task.sleep(for: .milliseconds(120))
                withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
            }
        } else {
            withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
        }
        return
    }

    // 左滑标记删除：<= -112pt 提交
    if horizontalDelta <= -swipeDeleteCommitThreshold {
        withAnimation(.spring(response: 0.2, dampingFraction: 0.86)) {
            swipeOffset = -SwipeDeleteMetrics.swipeDeleteRevealWidth
        }
        onMarkDeletionBySwipe()

        Task { @MainActor in
            try? await Task.sleep(for: .milliseconds(180))
            withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
        }
    } else {
        withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
    }
}
```

### Step 9: 红色蒙层不透明度

```swift
private var deletionMaskOpacity: Double {
    if isPendingDeletion {
        // 已标记状态下，右滑撤销 → 蒙层从 0.26 渐退到 0.08
        let cancelProgress = min(1, max(0, swipeOffset) / swipeUnmarkCommitThreshold)
        return Double(0.26 - (0.18 * cancelProgress))
    }

    // 左滑标记 → 蒙层从 0.08 渐增到 0.26
    guard canSwipeToMarkDeletion, swipeOffset < 0 else { return 0 }
    let progress = min(1, abs(swipeOffset) / swipeDeleteCommitThreshold)
    return Double(0.08 + (0.18 * progress))
}
```

### Step 10: 红色删除背景视图

```swift
@ViewBuilder
func swipeDeleteBackground(revealWidth: CGFloat, copy: AppCopy) -> some View {
    let tileSize = min(SwipeDeleteMetrics.swipeDeleteTileSize, max(0, revealWidth - 16))
    let showsMarkDeleteLabel = tileSize >= 68
    let iconSize = tileSize >= 80 ? CGFloat(20) : CGFloat(16)
    let iconContainerSize = min(42, max(28, tileSize * 0.42))

    HStack(spacing: 0) {
        Spacer(minLength: 0)

        if revealWidth > 0 {
            ZStack {
                Color.clear
                if tileSize > 0 {
                    VStack(spacing: tileSize >= 80 ? 10 : 6) {
                        Image(systemName: "trash.fill")
                            .font(.system(size: iconSize, weight: .bold))
                            .frame(width: iconContainerSize, height: iconContainerSize)
                            .background(Color.white.opacity(0.18), in: Circle())
                            .overlay(
                                Circle().strokeBorder(Color.white.opacity(0.12), lineWidth: 1)
                            )

                        if showsMarkDeleteLabel {
                            Text(copy.text(.markDelete))
                                .font(.system(size: 15, weight: .semibold))
                        }
                    }
                    .foregroundStyle(.white)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 12)
                    .frame(width: tileSize, height: tileSize)
                    .background(
                        RoundedRectangle(cornerRadius: SwipeDeleteMetrics.swipeDeleteTileCornerRadius, style: .continuous)
                            .fill(.red)
                    )
                    .shadow(color: .red.opacity(0.28), radius: 18, x: 0, y: 10)
                    .opacity(Double(min(1, revealWidth / 28)))
                }
            }
            .frame(width: revealWidth)
            .frame(maxHeight: .infinity)
        }
    }
}
```

### Step 11: 滚动锁定

```swift
private func setHorizontalSwipeLock(_ isLocked: Bool) {
    guard isReportingHorizontalSwipeLock != isLocked else { return }
    isReportingHorizontalSwipeLock = isLocked
    onHorizontalSwipeStateChange(isLocked)
}
```

### Step 12: 布局与手势挂载

在 card 的 `body` 中：

```swift
ZStack(alignment: .trailing) {
    // 底层：红色删除背景 (通过 offset 露出)
    swipeDeleteBackground(
        revealWidth: max(0, -swipeOffset),
        copy: copy
    )

    // 上层：媒体内容
    mediaContent
        .offset(x: swipeOffset)  // ← 核心：偏移联动
}

// 同时挂载手势
.simultaneousGesture(markDeletionSwipeGesture)

// 外部改变 isPendingDeletion 时重置动画
.onChange(of: isPendingDeletion) { _, _ in
    withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
    setHorizontalSwipeLock(false)
}
```

### Step 13: 父容器禁用滚动

父容器（ScrollView 所在）接收滑动锁定状态：

```swift
@State private var isHorizontalSwipeLocked = false

// ...
ScrollView(.vertical) {
    // ...
}
.scrollDisabled(isHorizontalSwipeLocked)

// 传给子组件
MediaCardView(
    // ...
    onHorizontalSwipeStateChange: { isLocked in
        isHorizontalSwipeLocked = isLocked
    }
)
```

### Step 14: 提交后自动跳转下一项（可选）

```swift
private func markItemDeletionAndAdvance(from itemID: String) {
    onMarkDeletionBySwipe(itemID)

    guard let currentIndex = items.firstIndex(where: { $0.id == itemID }) else { return }
    let nextIndex = currentIndex + 1
    guard items.indices.contains(nextIndex) else { return }

    withAnimation(.spring(response: 0.28, dampingFraction: 0.9)) {
        currentItemID = items[nextIndex].id
    }
}
```

### Step 15: Store 状态管理

```swift
@MainActor
final class MediaStore: ObservableObject {
    @Published private var pendingDeletionIDs: Set<String> = []

    var pendingDeletionCount: Int { pendingDeletionIDs.count }

    func isPendingDeletion(_ itemID: String) -> Bool {
        pendingDeletionIDs.contains(itemID)
    }

    func markPendingDeletion(itemID: String) {
        guard isPendingDeletion(itemID) == false else { return }
        // 可选：检查 item.isDeletable 权限
        pendingDeletionIDs.insert(itemID)
    }

    func removePendingDeletion(itemID: String) {
        guard isPendingDeletion(itemID) else { return }
        pendingDeletionIDs.remove(itemID)
    }

    func clearPendingDeletion() {
        pendingDeletionIDs.removeAll()
    }
}
```

### Step 16: 底部"左滑提示"横幅

```swift
// FeedBottomOverlayContent 结构体
struct FeedBottomOverlayContent {
    let showsSwipeToMarkHint: Bool  // 未标记时显示"左滑加入待删除"
    // ...
}
```

在底部叠加层中：

```swift
if content.showsSwipeToMarkHint {
    HStack(spacing: 6) {
        Image(systemName: "arrow.left")
            .font(.system(size: 12, weight: .bold))
        Text(copy.text(.swipeLeftToMarkDelete))
            .font(.system(size: 15, weight: .regular))
            .lineLimit(1)
    }
    .foregroundStyle(.white.opacity(0.72))
}
```

---

## 注意事项

1. **最小滑动距离** (`swipeGestureMinimumDistance: 14`) — 避免与点击/长按冲突
2. **方向优先** — 使用 2.2/1.8 的比率而非纯水平检测，适配不同握持角度
3. **onDisappear 释放锁** — 防止页面销毁后父容器残留锁定状态
4. **弹簧动画参数** — `response: 0.22-0.28, dampingFraction: 0.86-0.9` 提供顺手且有质感的回弹
5. **短暂停留设计** — 提交后视觉停留 120-180ms 再弹回，给用户"操作已生效"的感知
6. **ContentShape + simultaneousGesture** — 使用 `.contentShape(Rectangle())` 确保空白区域也能响应手势
