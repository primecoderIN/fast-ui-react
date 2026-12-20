import { useState } from "react";
import { Bold, Download, Italic, Plus, Save, Sparkles, Star, Trash2, Underline } from "lucide-react";
import {
  Button,
  ButtonGroup,
  Chip,
  ChipGroup,
  FloatingActionButton,
  Link,
  MenuItem,
  MenuSeparator,
  SegmentedControl,
  SplitButton,
  ToggleButton,
  ToggleGroup,
  useAppToast,
} from "@/design-system";
import { DemoCard } from "../DemoCard";
import { CHIP_ITEMS } from "../demo-data";

export function ButtonsActionsSection() {
  const toast = useAppToast();
  const [bold, setBold] = useState(true);
  const [styles, setStyles] = useState<string[]>(["bold", "italic"]);
  const [range, setRange] = useState("week");
  const [soloChip, setSoloChip] = useState(true);
  const [selectedChips, setSelectedChips] = useState<string[]>(["accessible", "rtl"]);
  const [showFab, setShowFab] = useState(false);

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
      <DemoCard
        title="Buttons — Variants, Sizes & States"
        description="Seven semantic variants, three heights, leading/trailing icons, loading and disabled states."
        components={["Button"]}
        docsId="components-button--docs"
        span={2}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              icon={<Sparkles />}
              onClick={() => toast.info("Primary button clicked", { tone: "brand" })}
            >
              Primary
            </Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="subtle">Subtle</Button>
            <Button variant="tertiary">Tertiary</Button>
            <Button variant="destructive" icon={<Trash2 />}>
              Destructive
            </Button>
            <Button variant="icon" icon={<Star />} aria-label="Favourite" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="small">
              Small
            </Button>
            <Button variant="primary" size="medium">
              Medium
            </Button>
            <Button variant="primary" size="large">
              Large
            </Button>
            <Button variant="secondary" isLoading>
              Loading
            </Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
          </div>
        </div>
      </DemoCard>

      <DemoCard
        title="ButtonGroup & SplitButton"
        description="Joined horizontal or vertical strips and a split button pairing a main action with a menu."
        components={["ButtonGroup", "SplitButton"]}
        docsId="components-buttongroup--docs"
      >
        <div className="flex flex-wrap items-start gap-4">
          <ButtonGroup aria-label="View density">
            <Button variant="secondary">Compact</Button>
            <Button variant="secondary">Default</Button>
            <Button variant="secondary">Comfortable</Button>
          </ButtonGroup>

          <SplitButton
            variant="primary"
            label="Save"
            icon={<Save />}
            menuLabel="More save options"
            onClick={() => toast.success("Saved changes", { tone: "brand" })}
          >
            <MenuItem onClick={() => toast.info("Saved as draft")}>Save as draft</MenuItem>
            <MenuItem onClick={() => toast.info("Published immediately")}>Save &amp; publish</MenuItem>
            <MenuSeparator />
            <MenuItem tone="danger" icon={<Trash2 />} onClick={() => toast.error("Changes discarded")}>
              Discard
            </MenuItem>
          </SplitButton>

          <ButtonGroup orientation="vertical" aria-label="Zoom controls">
            <Button variant="secondary" size="small">
              Zoom in
            </Button>
            <Button variant="secondary" size="small">
              Zoom out
            </Button>
          </ButtonGroup>
        </div>
      </DemoCard>

      <DemoCard
        title="ToggleButton, ToggleGroup & SegmentedControl"
        description="Pressed-state buttons, multi-toggle tool groups, and single-choice segmented switchers."
        components={["ToggleButton", "ToggleGroup", "SegmentedControl"]}
        docsId="components-togglegroup--docs"
      >
        <div className="flex flex-col items-start gap-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <ToggleButton pressed={bold} onPressedChange={setBold} icon={<Star />} size="small">
              {bold ? "Pinned" : "Pin item"}
            </ToggleButton>

            <ToggleGroup
              aria-label="Text formatting"
              multiple
              size="small"
              value={styles}
              onValueChange={setStyles}
              items={[
                { value: "bold", label: "Bold", icon: <Bold />, hideLabel: true },
                { value: "italic", label: "Italic", icon: <Italic />, hideLabel: true },
                { value: "underline", label: "Underline", icon: <Underline />, hideLabel: true },
              ]}
            />
          </div>

          <SegmentedControl
            aria-label="Reporting interval"
            value={range}
            onValueChange={setRange}
            items={[
              { value: "day", label: "Day" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "year", label: "Year" },
            ]}
          />
          <span className="text-caption text-fg-secondary">
            Active styles: <strong className="text-fg">{styles.join(", ") || "none"}</strong> · Interval:{" "}
            <strong className="text-fg">{range}</strong>
          </span>
        </div>
      </DemoCard>

      <DemoCard
        title="Chip & ChipGroup"
        description="Selectable filter pills — standalone toggle or single/multi-select group."
        components={["Chip", "ChipGroup"]}
        docsId="components-chip--docs"
      >
        <div className="flex flex-col items-start gap-3">
          <Chip checked={soloChip} onCheckedChange={setSoloChip} size="small">
            Verified components only
          </Chip>
          <ChipGroup
            aria-label="Feature filters"
            multiple
            items={CHIP_ITEMS}
            value={selectedChips}
            onValueChange={setSelectedChips}
          />
          <span className="text-caption text-fg-secondary">
            Selected: <strong className="text-fg">{selectedChips.join(", ") || "none"}</strong>
          </span>
        </div>
      </DemoCard>

      <DemoCard
        title="Link & FloatingActionButton"
        description="Styled inline links and a viewport-anchored floating action button with optional action menu."
        components={["Link", "FloatingActionButton"]}
        docsId="components-floatingactionbutton--docs"
      >
        <div className="flex flex-col items-start gap-3">
          <div className="flex flex-wrap items-center gap-4 text-body-sm">
            <Link href="../storybook/" tone="brand" underline="hover">
              Brand link (hover underline)
            </Link>
            <Link href="../storybook/?path=/docs/guides-getting-started--docs" tone="brand" underline="always">
              Always underlined
            </Link>
            <Link href="../" tone="inherit" underline="always">
              Inherited tone
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="small"
              icon={<Plus />}
              onClick={() => {
                setShowFab((prev) => !prev);
              }}
            >
              {showFab ? "Hide live FAB in corner" : "Show live FAB in bottom-end corner"}
            </Button>
            <span className="text-caption text-fg-secondary">
              Toggle to test the fixed-position <code className="font-mono text-fg">FloatingActionButton</code> with its
              action menu.
            </span>
          </div>
          {showFab ? (
            <FloatingActionButton
              icon={<Plus />}
              aria-label="Quick actions"
              actions={
                <>
                  <MenuItem icon={<Sparkles />} onClick={() => toast.info("Created new item", { tone: "brand" })}>
                    New workspace
                  </MenuItem>
                  <MenuItem icon={<Download />} onClick={() => toast.info("Export started")}>
                    Export snapshot
                  </MenuItem>
                </>
              }
            >
              Quick action
            </FloatingActionButton>
          ) : null}
        </div>
      </DemoCard>
    </div>
  );
}
