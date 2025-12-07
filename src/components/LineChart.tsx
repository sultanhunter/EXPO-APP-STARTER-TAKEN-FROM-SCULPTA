import { Colors } from "@/src/constants/Colors";
import { useColorScheme } from "nativewind";
import React, { useMemo } from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";

type DataPoint = {
  label: string; // short date or index label
  value: number; // 0-10 scale
};

interface LineChartProps {
  data: DataPoint[];
  height?: number;
  minWidth?: number; // minimum width of chart area
  yMax?: number; // default 10
  title?: string;
}

// Simple responsive line/area chart for 0-10 scores
export const LineChart = ({
  data,
  height = 200,
  minWidth = 320,
  yMax = 10,
  title,
}: LineChartProps) => {
  const { colorScheme } = useColorScheme();
  const palette = Colors[colorScheme ?? "light"];

  const MARGIN = 24;
  const STEP_X = 56; // horizontal space per point
  const width = Math.max(
    minWidth,
    MARGIN * 2 + STEP_X * Math.max(1, data.length - 1)
  );
  const chartW = width - MARGIN * 2;
  const chartH = height - MARGIN * 2;

  const { pathD, areaD, gridY, xLabels } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        pathD: "",
        areaD: "",
        gridY: [],
        xLabels: [] as { x: number; label: string }[],
      };
    }

    const toXY = (idx: number, v: number) => {
      const x =
        MARGIN + chartW * (data.length === 1 ? 0 : idx / (data.length - 1));
      // invert y (0 at bottom)
      const y =
        MARGIN + chartH - (Math.min(Math.max(v, 0), yMax) / yMax) * chartH;
      return { x, y };
    };

    let d = "";
    let area = "";
    data.forEach((pt, i) => {
      const { x, y } = toXY(i, pt.value);
      d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
      if (i === 0) {
        area = `M ${x} ${MARGIN + chartH} L ${x} ${y}`;
      } else {
        area += ` L ${x} ${y}`;
      }
      if (i === data.length - 1) {
        area += ` L ${x} ${MARGIN + chartH} Z`;
      }
    });

    // horizontal grid (5 levels)
    const gridYVals = Array.from({ length: 5 }, (_, i) => {
      const val = (i + 1) * (yMax / 5);
      const y = MARGIN + chartH - (val / yMax) * chartH;
      return { y, val };
    });

    const labels = data.map((pt, i) => {
      const { x } = toXY(i, 0);
      return { x, label: pt.label };
    });

    return { pathD: d, areaD: area, gridY: gridYVals, xLabels: labels };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(data), colorScheme, height, width, yMax]);

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={palette.primary} stopOpacity={0.28} />
            <Stop
              offset="100%"
              stopColor={palette.primary}
              stopOpacity={0.02}
            />
          </LinearGradient>
        </Defs>

        {/* Background */}
        <Rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill={palette.card}
          rx={12}
        />

        {/* Title */}
        {title ? (
          <SvgText
            x={MARGIN}
            y={MARGIN - 6}
            fontSize={14}
            fill={palette.foreground}
          >
            {title}
          </SvgText>
        ) : null}

        {/* Grid lines and Y labels */}
        {gridY.map((g, idx) => (
          <React.Fragment key={`grid-group-${idx}`}>
            <Path
              d={`M ${MARGIN} ${g.y} H ${width - MARGIN}`}
              stroke={palette.border}
              strokeWidth={1}
              opacity={0.3}
            />
            <SvgText
              x={MARGIN - 8}
              y={g.y}
              fontSize={10}
              fill={palette["muted-foreground"]}
              textAnchor="end"
              alignmentBaseline="middle"
            >
              {Math.round(g.val)}
            </SvgText>
          </React.Fragment>
        ))}

        {/* Area under line */}
        {areaD ? <Path d={areaD} fill="url(#grad)" /> : null}

        {/* Line */}
        {pathD ? (
          <Path
            d={pathD}
            stroke={palette.primary}
            strokeWidth={2}
            fill="none"
          />
        ) : null}

        {/* X labels */}
        {xLabels.map((l, i) => (
          <SvgText
            key={`xlabel-${i}`}
            x={l.x}
            y={height - 6}
            fontSize={10}
            fill={palette["muted-foreground"]}
            textAnchor="middle"
          >
            {l.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
};

export default LineChart;
