import {Composition, type CalculateMetadataFunction} from 'remotion';

import {
  DEFAULT_TREEMAP_VIDEO_PROPS,
  TREEMAP_VIDEO_FPS,
  VIDEO_WIDTH,
  VIDEO_HEIGHT,
  LANDSCAPE_WIDTH,
  LANDSCAPE_HEIGHT,
  TreemapVideo,
  TreemapVideoLandscape,
  resolveTreemapVideoDurationFromProps,
  type TreemapVideoProps,
} from './TreemapVideo';

const calculateMetadata: CalculateMetadataFunction<TreemapVideoProps> = ({props}) => ({
  durationInFrames: resolveTreemapVideoDurationFromProps(props) * TREEMAP_VIDEO_FPS,
});

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="TreemapVideo"
        component={TreemapVideo}
        calculateMetadata={calculateMetadata}
        durationInFrames={
          resolveTreemapVideoDurationFromProps(DEFAULT_TREEMAP_VIDEO_PROPS) * TREEMAP_VIDEO_FPS
        }
        fps={TREEMAP_VIDEO_FPS}
        height={VIDEO_HEIGHT}
        width={VIDEO_WIDTH}
        defaultProps={DEFAULT_TREEMAP_VIDEO_PROPS}
      />
      <Composition
        id="TreemapVideoLandscape"
        component={TreemapVideoLandscape}
        calculateMetadata={calculateMetadata}
        durationInFrames={
          resolveTreemapVideoDurationFromProps(DEFAULT_TREEMAP_VIDEO_PROPS) * TREEMAP_VIDEO_FPS
        }
        fps={TREEMAP_VIDEO_FPS}
        height={LANDSCAPE_HEIGHT}
        width={LANDSCAPE_WIDTH}
        defaultProps={DEFAULT_TREEMAP_VIDEO_PROPS}
      />
    </>
  );
}
