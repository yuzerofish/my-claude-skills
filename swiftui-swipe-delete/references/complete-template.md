# 完整代码模板

此文件包含可从 SKILL.md 中引用的完整可运行代码模板，适用于直接拷贝到 SwiftUI 项目中。

## SwipeDeleteCardView.swift — 完整卡片视图

```swift
import SwiftUI

// MARK: - Layout Metrics
enum SwipeDeleteMetrics {
    static let swipeDeleteRevealWidth: CGFloat = 128
    static let swipeDeleteTileSize: CGFloat = 92
    static let swipeDeleteTileCornerRadius: CGFloat = 24
}

// MARK: - 可复用滑动删除卡片
struct SwipeDeleteCardView<Content: View>: View {
    // MARK: Gesture Constants
    private let swipeDeleteCommitThreshold: CGFloat = 112
    private let swipeUnmarkRevealWidth: CGFloat = 92
    private let swipeUnmarkCommitThreshold: CGFloat = 84
    private let swipeGestureMinimumDistance: CGFloat = 14
    private let leftSwipeStartThreshold: CGFloat = -34
    private let rightSwipeStartThreshold: CGFloat = 36
    private let swipeStartDominanceRatio: CGFloat = 2.2
    private let swipeEndDominanceRatio: CGFloat = 1.8

    // MARK: Inputs
    let isDeletable: Bool
    let isPendingDeletion: Bool
    let markDeleteLabel: String
    let swipeLeftHint: String
    let swipeRightHint: String
    let onMarkDeletionBySwipe: () -> Void
    let onUnmarkDeletionBySwipe: () -> Void
    let onHorizontalSwipeStateChange: (Bool) -> Void
    let content: () -> Content

    // MARK: State
    @State private var swipeOffset: CGFloat = 0
    @State private var tracksHorizontalSwipe = false
    @State private var isReportingHorizontalSwipeLock = false

    var body: some View {
        GeometryReader { geometry in
            ZStack(alignment: .trailing) {
                // 红色删除背景
                swipeDeleteBackground

                ZStack {
                    content()
                        .frame(maxWidth: .infinity, maxHeight: .infinity)

                    // 红色蒙层
                    if deletionMaskOpacity > 0 {
                        Rectangle()
                            .fill(.red.opacity(deletionMaskOpacity))
                            .allowsHitTesting(false)
                    }

                    // 已标记提示
                    if isPendingDeletion {
                        VStack(spacing: 8) {
                            HStack(spacing: 6) {
                                Image(systemName: "arrow.right")
                                    .font(.system(size: 15, weight: .bold))
                                Text(swipeRightHint)
                                    .font(.system(size: 15, weight: .regular))
                                    .lineLimit(1)
                            }
                        }
                        .foregroundStyle(.white.opacity(0.96))
                        .padding(.horizontal, 14)
                        .padding(.vertical, 10)
                        .background(Color.white.opacity(0.2), in: Capsule())
                        .allowsHitTesting(false)
                    }
                }
                .offset(x: swipeOffset)
            }
        }
        .contentShape(Rectangle())
        .simultaneousGesture(markDeletionSwipeGesture)
        .onChange(of: isPendingDeletion) { _, _ in
            withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) {
                swipeOffset = 0
            }
            setHorizontalSwipeLock(false)
        }
        .onDisappear {
            setHorizontalSwipeLock(false)
        }
    }

    // MARK: - 红色删除背景
    @ViewBuilder
    private var swipeDeleteBackground: some View {
        let revealWidth = max(0, -swipeOffset)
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
                                Text(markDeleteLabel)
                                    .font(.system(size: 15, weight: .semibold, design: .default))
                                    .multilineTextAlignment(.center)
                                    .lineLimit(3)
                                    .minimumScaleFactor(0.8)
                            }
                        }
                        .foregroundStyle(.white)
                        .padding(.horizontal, 10)
                        .padding(.vertical, 12)
                        .frame(width: tileSize, height: tileSize)
                        .background(
                            RoundedRectangle(
                                cornerRadius: SwipeDeleteMetrics.swipeDeleteTileCornerRadius,
                                style: .continuous
                            )
                            .fill(.red)
                        )
                        .overlay(
                            RoundedRectangle(
                                cornerRadius: SwipeDeleteMetrics.swipeDeleteTileCornerRadius,
                                style: .continuous
                            )
                            .strokeBorder(Color.white.opacity(0.16), lineWidth: 1)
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

    // MARK: - 蒙层不透明度
    private var deletionMaskOpacity: Double {
        if isPendingDeletion {
            let cancelProgress = min(1, max(0, swipeOffset) / swipeUnmarkCommitThreshold)
            return Double(0.26 - (0.18 * cancelProgress))
        }

        guard canSwipeToMarkDeletion, swipeOffset < 0 else { return 0 }

        let progress = min(1, abs(swipeOffset) / swipeDeleteCommitThreshold)
        return Double(0.08 + (0.18 * progress))
    }

    // MARK: - 手势
    private var markDeletionSwipeGesture: some Gesture {
        DragGesture(minimumDistance: swipeGestureMinimumDistance, coordinateSpace: .local)
            .onChanged { value in handleMarkDeletionSwipeChanged(value) }
            .onEnded { value in handleMarkDeletionSwipeEnded(value) }
    }

    // MARK: - 滑动中处理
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
            setHorizontalSwipeLock(true)
        }

        guard tracksHorizontalSwipe else { return }

        if canSwipeToUnmarkDeletion {
            swipeOffset = max(0, min(swipeUnmarkRevealWidth, horizontalDelta))
        } else {
            swipeOffset = max(-SwipeDeleteMetrics.swipeDeleteRevealWidth, min(0, horizontalDelta))
        }
    }

    // MARK: - 滑动结束提交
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

        guard abs(horizontalDelta) > abs(verticalDelta) * swipeEndDominanceRatio else {
            withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
            return
        }

        if canSwipeToUnmarkDeletion {
            if horizontalDelta >= swipeUnmarkCommitThreshold {
                withAnimation(.spring(response: 0.22, dampingFraction: 0.9)) {
                    swipeOffset = swipeUnmarkRevealWidth
                }
                onUnmarkDeletionBySwipe()

                Task { @MainActor in
                    try? await Task.sleep(for: .milliseconds(120))
                    withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
                }
            } else {
                withAnimation(.spring(response: 0.26, dampingFraction: 0.86)) { swipeOffset = 0 }
            }
            return
        }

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

    // MARK: - 条件
    private var canSwipeToMarkDeletion: Bool { isDeletable && isPendingDeletion == false }
    private var canSwipeToUnmarkDeletion: Bool { isDeletable && isPendingDeletion }
    private var canHandleDeletionSwipe: Bool { canSwipeToMarkDeletion || canSwipeToUnmarkDeletion }

    // MARK: - 方向判定
    private func shouldStartHorizontalSwipe(horizontalDelta: CGFloat, verticalDelta: CGFloat) -> Bool {
        let horizontalDominant = abs(horizontalDelta) > abs(verticalDelta) * swipeStartDominanceRatio

        if canSwipeToUnmarkDeletion {
            guard horizontalDelta >= rightSwipeStartThreshold else { return false }
            return horizontalDominant
        }

        guard horizontalDelta <= leftSwipeStartThreshold else { return false }
        return horizontalDominant
    }

    // MARK: - 滚动锁定
    private func setHorizontalSwipeLock(_ isLocked: Bool) {
        guard isReportingHorizontalSwipeLock != isLocked else { return }
        isReportingHorizontalSwipeLock = isLocked
        onHorizontalSwipeStateChange(isLocked)
    }
}
```

## Usage Example: 配合 paging ScrollView 使用

```swift
struct MyFeedView: View {
    let items: [MyMediaItem]
    @StateObject private var store = MediaStore()
    @State private var currentItemID: String?
    @State private var isHorizontalSwipeLocked = false

    var body: some View {
        ScrollView(.vertical) {
            LazyVStack(spacing: 0) {
                ForEach(items) { item in
                    SwipeDeleteCardView(
                        isDeletable: item.isDeletable,
                        isPendingDeletion: store.isPendingDeletion(item.id),
                        markDeleteLabel: "加入待删除",
                        swipeLeftHint: "左滑加入待删除",
                        swipeRightHint: "右滑移出待删除",
                        onMarkDeletionBySwipe: {
                            store.markPendingDeletion(itemID: item.id)
                        },
                        onUnmarkDeletionBySwipe: {
                            store.removePendingDeletion(itemID: item.id)
                        },
                        onHorizontalSwipeStateChange: { isLocked in
                            isHorizontalSwipeLocked = isLocked
                        },
                        content: {
                            Text(item.title)
                                .frame(maxWidth: .infinity, maxHeight: .infinity)
                                .background(Color.gray)
                        }
                    )
                    .frame(height: UIScreen.main.bounds.height)
                    .id(item.id)
                }
            }
            .scrollTargetLayout()
        }
        .scrollTargetBehavior(.paging)
        .scrollDisabled(isHorizontalSwipeLocked)
        .scrollPosition(id: $currentItemID)
        .scrollIndicators(.hidden)
    }
}
```
