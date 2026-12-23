import { StrictMode, type CSSProperties, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  Banner,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Cluster,
  Container,
  DirectionProvider,
  Field,
  Fieldset,
  Grid,
  Input,
  Link,
  RadioGroup,
  RadioGroupItem,
  RadioCard,
  Section,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sidebar,
  Split,
  Stack,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Text,
  ThemeScope,
  ToggleGroup,
  ToggleGroupItem,
  type SectionTone,
} from "../../src";
import aurora from "../../../tokens/src/generated/themes/aurora.json";
import base from "../../../tokens/src/generated/themes/base.json";
import corporate from "../../../tokens/src/generated/themes/corporate.json";
import nature from "../../../tokens/src/generated/themes/nature.json";
import quirky from "../../../tokens/src/generated/themes/quirky.json";
import "./fixture.css";

// `?case=<name>&w=<px>` renders one case inside a frame of that width, so the
// tests can change the container width without changing the viewport.
const params = new URLSearchParams(location.search);
const width = params.get("w");
const name = params.get("case") ?? "";
// `dir=rtl` puts the page in right-to-left the documented way: `<html dir>` plus
// a `DirectionProvider`, which the Radix parts (Tabs, RadioGroup, Select) need.
const dir = params.get("dir") === "rtl" ? "rtl" : null;
if (dir) document.documentElement.dir = dir;

const Box = ({ id, children }: { id: string; children?: ReactNode }) => (
  // No horizontal padding on the measured box: Split's ratio applies to content boxes.
  <div data-testid={id}>
    <div className="bg-ds-surface-subtle py-ds-gap-sm">{children ?? id}</div>
  </div>
);

// Every interactive component once, for the environment tests (H19, R37). The
// ids are the contract of `environments.spec.ts`.
const Gallery = () => (
  <Stack gap="md" data-testid="gallery">
    <Cluster gap="sm" data-testid="actions">
      <Button data-testid="button-primary">Primary</Button>
      <Button variant="secondary" data-testid="button-secondary">
        Secondary
      </Button>
      <Link href="#x" data-testid="link">
        Link
      </Link>
    </Cluster>
    <Field label="Email" description="We never share it.">
      <Input data-testid="input" />
    </Field>
    <Field label="Subscribe" layout="inline" data-testid="checkbox-field">
      <Checkbox data-testid="checkbox" />
    </Field>
    <Fieldset legend="Plan">
      <RadioGroup defaultValue="a" aria-label="Plan">
        <RadioGroupItem value="a" aria-label="A" data-testid="radio-a" />
        <RadioGroupItem value="b" aria-label="B" data-testid="radio-b" />
      </RadioGroup>
    </Fieldset>
    <Select defaultValue="a">
      <SelectTrigger aria-label="Letter" data-testid="select-trigger">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="a">Option a</SelectItem>
        <SelectItem value="b">Option b</SelectItem>
      </SelectContent>
    </Select>
    <Tabs defaultValue="one">
      <TabsList aria-label="Sections">
        <TabsTrigger value="one" data-testid="tab-one">
          One
        </TabsTrigger>
        <TabsTrigger value="two" data-testid="tab-two">
          Two
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">First panel</TabsContent>
      <TabsContent value="two">Second panel</TabsContent>
    </Tabs>
  </Stack>
);

// R07 class of defect: a component that is itself a flex item in a parent that
// sizes it to its content. Each control sits directly in the parent, once per
// parent, so a control that collapses (zero width) or overlaps is caught.
const flexItems = (prefix: string) => [
  <Button key="b" data-testid={`${prefix}-button`}>
    Button
  </Button>,
  <Link key="l" href="#x" data-testid={`${prefix}-link`}>
    Link
  </Link>,
  <Input key="i" aria-label="Name" data-testid={`${prefix}-input`} />,
  <Checkbox key="c" aria-label="Agree" data-testid={`${prefix}-checkbox`} />,
  <RadioGroup key="r" defaultValue="a" aria-label="Pick">
    <RadioGroupItem value="a" aria-label="A" data-testid={`${prefix}-radio`} />
  </RadioGroup>,
  <Select key="s" defaultValue="a">
    <SelectTrigger aria-label="Letter" data-testid={`${prefix}-select`}>
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="a">Option a</SelectItem>
    </SelectContent>
  </Select>,
  <Tabs key="t" defaultValue="one">
    <TabsList aria-label="Sections">
      <TabsTrigger value="one" data-testid={`${prefix}-tab`}>
        One
      </TabsTrigger>
    </TabsList>
    <TabsContent value="one">Panel</TabsContent>
  </Tabs>,
];

// An open list keeps the mode of the scope it was opened from (S69).
const Picker = () => (
  <Select defaultValue="a">
    <SelectTrigger aria-label="Pick">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="a">A</SelectItem>
      <SelectItem value="b">B</SelectItem>
    </SelectContent>
  </Select>
);
const scope = {
  theme: "base",
  vars: base.vars,
  darkVars: base.dark.vars,
};

// Every size of every sized control, and the other targets, per theme (S72).
const controlSizes = ["xs", "sm", "md", "lg", "xl"] as const;
const SizeSet = ({ theme }: { theme: string }) => (
  <Stack gap="sm" align="start">
    {controlSizes.map((size) => (
      <Cluster key={size} gap="sm" align="center">
        <Button size={size} data-target data-testid={`${theme}-button-${size}`}>
          Button {size}
        </Button>
        <Input
          size={size}
          aria-label={`Name ${size}`}
          placeholder={size}
          data-target
          data-testid={`${theme}-input-${size}`}
        />
        <Select defaultValue="a">
          <SelectTrigger
            size={size}
            aria-label={`Letter ${size}`}
            data-target
            data-testid={`${theme}-select-${size}`}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
      </Cluster>
    ))}
    <Tabs defaultValue="one">
      <TabsList aria-label="Sections">
        <TabsTrigger value="one" data-target data-testid={`${theme}-tab`}>
          One
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">Panel</TabsContent>
    </Tabs>
    <ToggleGroup type="single" aria-label="Toggle">
      <ToggleGroupItem value="a" data-target data-testid={`${theme}-toggle`}>
        A
      </ToggleGroupItem>
    </ToggleGroup>
  </Stack>
);

const cases: Record<string, ReactNode> = {
  sizes: (
    <Stack gap="lg">
      {[
        ["base", base],
        ["corporate", corporate],
        ["nature", nature],
        ["quirky", quirky],
        ["aurora", aurora],
      ].map(([theme, json]) => (
        <ThemeScope
          key={theme as string}
          theme={theme as string}
          vars={(json as typeof base).vars}
          data-testid={`sizes-${theme as string}`}
        >
          <SizeSet theme={theme as string} />
        </ThemeScope>
      ))}
    </Stack>
  ),
  // One page of everything S72 added, for screenshots.
  showcase: (
    <Stack gap="lg">
      <h1 className="ds-type-hero">Hero headline</h1>
      {(["compact", "comfortable", "spacious"] as const).map((density) => (
        <Stack key={density} gap="sm" data-ds-density={density}>
          <Text variant="label">{density}</Text>
          <SizeSet theme={density} />
        </Stack>
      ))}
      <div className="ds-nest ds-border border-ds-border">
        <div className="ds-nest-inner bg-ds-surface-subtle p-ds-gap-sm">
          Inner corner follows the outer one
        </div>
      </div>
    </Stack>
  ),
  "density-nested": (
    <Stack gap="sm" align="start" data-ds-density="comfortable">
      <Button data-testid="outer">Outer</Button>
      <Stack gap="sm" align="start" data-ds-density="compact">
        <Button data-testid="compact">Compact</Button>
        <Button size="xs" data-testid="compact-xs">
          Compact xs
        </Button>
        <Stack gap="sm" align="start" data-ds-density="comfortable">
          <Button data-testid="back">Comfortable again</Button>
        </Stack>
      </Stack>
      <Stack gap="sm" align="start" data-ds-density="spacious">
        <Button data-testid="spacious">Spacious</Button>
      </Stack>
    </Stack>
  ),
  "density-scope": (
    <Stack gap="sm" align="start">
      {(["compact", undefined] as const).map((density) => (
        <ThemeScope
          key={density ?? "plain"}
          theme="base"
          vars={base.vars}
          density={density}
        >
          <Select defaultValue="a">
            <SelectTrigger
              aria-label={density ?? "plain"}
              data-testid={`scope-${density ?? "plain"}`}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="a">A</SelectItem>
            </SelectContent>
          </Select>
        </ThemeScope>
      ))}
    </Stack>
  ),
  corners: (
    <Stack gap="md">
      <div className="ds-nest ds-border border-ds-border" data-testid="outer">
        <div className="ds-nest-inner bg-ds-surface-subtle" data-testid="inner">
          Inner
        </div>
      </div>
      <div
        className="ds-nest"
        style={{ "--ds-nest-padding": "20px" } as CSSProperties}
      >
        <div className="ds-nest-inner" data-testid="inner-flat">
          Flat
        </div>
      </div>
      <div className="rounded-ds-detail" data-testid="detail">
        detail
      </div>
      <div className="rounded-ds-overlay" data-testid="overlay">
        overlay
      </div>
      <div className="rounded-ds-feature" data-testid="feature">
        feature
      </div>
      <h1 className="ds-type-hero" data-testid="hero">
        Hero
      </h1>
    </Stack>
  ),
  contrast: (
    <>
      {(["canvas", "inverse", "brand"] as const).map((t) => (
        <Section key={t} tone={t} padding="sm">
          <Stack gap="sm" align="start">
            <Text data-testid={`primary-${t}`}>Body</Text>
            <Text variant="caption" data-testid={`muted-${t}`}>
              Muted
            </Text>
            <Card data-testid={`card-${t}`}>
              <CardContent>Card</CardContent>
            </Card>
          </Stack>
        </Section>
      ))}
      <Input aria-label="Name" defaultValue="Typed" data-testid="cinput" />
    </>
  ),
  environments: <Gallery />,
  // A ThemeScope applies its own `vars` and nothing else, so whatever the app
  // set on `:root` still reaches what the vars leave out.
  "scope-inherits": (
    <ThemeScope theme="base" vars={{ "--ds-radius-control": "3px" }}>
      <Button data-testid="scoped">Scoped</Button>
      <Picker />
    </ThemeScope>
  ),
  "mode-dark": (
    <ThemeScope {...scope} mode="dark">
      <Picker />
    </ThemeScope>
  ),
  "mode-light-in-dark": (
    <ThemeScope {...scope} mode="dark">
      <ThemeScope {...scope} mode="light">
        <Picker />
      </ThemeScope>
    </ThemeScope>
  ),
  "mode-inherited": (
    <ThemeScope {...scope} mode="dark">
      <ThemeScope {...scope}>
        <Picker />
      </ThemeScope>
    </ThemeScope>
  ),
  // State styles side by side, for the computed-style tests that replaced class
  // assertions (H19, R38): each pair differs only in the state under test.
  styles: (
    <Stack gap="sm">
      <Cluster gap="sm" align="center">
        <Button data-testid="btn-on">On</Button>
        <Button disabled data-testid="btn-off">
          Off
        </Button>
        <Button size="sm" data-testid="btn-sm">
          Small
        </Button>
        <Button size="md" data-testid="btn-md">
          Medium
        </Button>
        <Input aria-label="Normal" data-testid="in-on" />
        <Input aria-label="Disabled" disabled data-testid="in-off" />
        <Input aria-label="Invalid" aria-invalid data-testid="in-bad" />
        <Input aria-label="Small" size="sm" data-testid="in-sm" />
      </Cluster>
      <Cluster gap="sm" align="center">
        <Checkbox aria-label="Normal" data-testid="cb-on" />
        <Checkbox aria-label="Disabled" disabled data-testid="cb-off" />
        <Checkbox aria-label="Invalid" aria-invalid data-testid="cb-bad" />
        <Checkbox
          aria-label="Checked"
          defaultChecked
          data-testid="cb-checked"
        />
        <Select defaultValue="a">
          <SelectTrigger aria-label="Normal" data-testid="sel-on">
            <SelectValue />
          </SelectTrigger>
          <SelectContent data-testid="sel-list">
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="a" disabled>
          <SelectTrigger aria-label="Disabled" data-testid="sel-off">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">A</SelectItem>
          </SelectContent>
        </Select>
      </Cluster>
      <Text>
        <Link href="#x" data-testid="link-inline">
          Inline
        </Link>{" "}
        <Link href="#x" variant="standalone" data-testid="link-standalone">
          Standalone
        </Link>
      </Text>
      <Cluster gap="md" align="start">
        <Card variant="raised" data-testid="card-raised">
          <CardContent>Raised</CardContent>
        </Card>
        <Card variant="outline" data-testid="card-outline">
          <CardContent>Outline</CardContent>
        </Card>
      </Cluster>
    </Stack>
  ),
  "flex-items": (
    <Stack gap="md">
      <div style={{ display: "flex", gap: 8 }} data-testid="row">
        {flexItems("row")}
      </div>
      <Cluster gap="sm" data-testid="cluster">
        {flexItems("cluster")}
      </Cluster>
      <Stack align="center" gap="sm" data-testid="centre">
        {flexItems("centre")}
      </Stack>
    </Stack>
  ),
  "split-1-1": (
    <Split ratio="1:1">
      <Box id="a" />
      <Box id="b" />
    </Split>
  ),
  "split-1-2": (
    <Split ratio="1:2">
      <Box id="a" />
      <Box id="b" />
    </Split>
  ),
  "split-2-1": (
    <Split ratio="2:1">
      <Box id="a" />
      <Box id="b" />
    </Split>
  ),
  "sidebar-start": (
    <Sidebar sidebar={<Box id="a" />}>
      <Box id="b">
        content averyveryveryveryveryveryveryveryveryveryveryveryverylongword
      </Box>
    </Sidebar>
  ),
  "sidebar-end": (
    <Sidebar sidebarSide="end" sidebar={<Box id="a" />}>
      <Box id="b" />
    </Sidebar>
  ),
  // Focusable content so tab order can be compared with the visual order (F10).
  // Buttons, because WebKit on macOS does not Tab to links by default.
  "sidebar-start-focus": (
    <Sidebar sidebar={<button id="a">a</button>}>
      <button id="b">b</button>
    </Sidebar>
  ),
  "sidebar-end-focus": (
    <Sidebar sidebarSide="end" sidebar={<button id="a">a</button>}>
      <button id="b">b</button>
    </Sidebar>
  ),
  targets: (
    // Padded so a point just outside either control is still inside the page.
    <Cluster gap="lg" style={{ padding: 24 }}>
      <Checkbox aria-label="check" data-testid="check" />
      <RadioGroup>
        <RadioGroupItem value="r" aria-label="radio" data-testid="radio" />
      </RadioGroup>
    </Cluster>
  ),
  "grid-cols-3": (
    <Grid cols={3} gap="sm">
      <Box id="a" />
      <Box id="b" />
      <Box id="c" />
    </Grid>
  ),
  // R07: a container-query wrapper must not collapse to zero width in a flex
  // parent, and `className` must land on the element that is the flex item.
  "grid-in-cluster": (
    <Cluster gap="sm">
      <Grid cols={2} gap="sm" data-testid="outer">
        <Box id="a" />
        <Box id="b" />
      </Grid>
    </Cluster>
  ),
  "grid-in-stack-centre": (
    <Stack align="center">
      <Grid cols={2} gap="sm" data-testid="outer">
        <Box id="a" />
        <Box id="b" />
      </Grid>
    </Stack>
  ),
  "grid-in-stack-start-capped": (
    <Stack align="start">
      <Grid cols={2} gap="sm" className="max-w-ds-sm" data-testid="outer">
        <Box id="a" />
        <Box id="b" />
      </Grid>
    </Stack>
  ),
  "grid-fit-md": (
    <Grid minItemWidth="md" gap="sm">
      <Box id="a" />
      <Box id="b" />
      <Box id="c" />
      <Box id="d" />
    </Grid>
  ),
  "container-sm": (
    <Container size="sm" data-testid="container">
      <Box id="a" />
    </Container>
  ),
  stack: (
    <Stack gap="lg" data-testid="stack">
      <Box id="a" />
      <Box id="b" />
    </Stack>
  ),
  cluster: (
    <Cluster gap="sm" data-testid="cluster">
      <Box id="a">Alpha item</Box>
      <Box id="b">Beta item</Box>
      <Box id="c">Gamma item</Box>
    </Cluster>
  ),
  section: (
    <>
      <Section tone="inverse" padding="lg" data-testid="inverse">
        <Box id="a" />
      </Section>
      <Section tone="canvas" padding="sm" data-testid="canvas">
        <Box id="b" />
      </Section>
    </>
  ),
  // Every tone with the roles a component reads inside it (H4, F02).
  tones: (
    <>
      {(["canvas", "subtle", "inverse", "brand"] as SectionTone[]).map((t) => (
        <Section key={t} tone={t} padding="sm" data-testid={`tone-${t}`}>
          <Stack gap="sm">
            <Text data-testid={`text-${t}`}>Body text</Text>
            <Text variant="caption" data-testid={`muted-${t}`}>
              Muted text
            </Text>
            <Link href="#x" data-testid={`link-${t}`}>
              Link
            </Link>
            <Cluster gap="sm">
              <Button data-testid={`primary-${t}`}>Primary</Button>
              <Button variant="secondary" data-testid={`secondary-${t}`}>
                Secondary
              </Button>
              <Checkbox aria-label={`check ${t}`} data-testid={`check-${t}`} />
            </Cluster>
          </Stack>
        </Section>
      ))}
    </>
  ),
  // B06: every field on every tone. A field keeps its light fill, so its text,
  // its checked mark and its boundary must read on that fill, not on the tone.
  "field-tones": (
    <>
      {(["canvas", "inverse", "brand", "gradient"] as const).map((t) => {
        const fields = (
          <Stack gap="sm" align="start">
            <Input
              aria-label={`Name ${t}`}
              defaultValue="Typed text"
              data-testid={`finput-${t}`}
            />
            <Select defaultValue="a">
              <SelectTrigger
                aria-label={`Letter ${t}`}
                data-testid={`fselect-${t}`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">Option a</SelectItem>
              </SelectContent>
            </Select>
            <ToggleGroup
              type="single"
              defaultValue="b"
              aria-label={`Toggle ${t}`}
            >
              <ToggleGroupItem value="a" data-testid={`ftoggle-off-${t}`}>
                Off item
              </ToggleGroupItem>
              <ToggleGroupItem value="b" data-testid={`ftoggle-on-${t}`}>
                On item
              </ToggleGroupItem>
            </ToggleGroup>
            <RadioGroup defaultValue="a" aria-label={`Cards ${t}`}>
              <RadioCard
                value="a"
                label="Card label"
                description="Card description"
                media={
                  <Text as="span" data-testid={`fmedia-${t}`}>
                    App content
                  </Text>
                }
                data-testid={`fcard-${t}`}
              />
              <RadioGroupItem
                value="b"
                aria-label={`dot ${t}`}
                data-testid={`fdot-off-${t}`}
              />
            </RadioGroup>
            <RadioGroup defaultValue="a" aria-label={`Dot ${t}`}>
              <RadioGroupItem
                value="a"
                aria-label={`checked dot ${t}`}
                data-testid={`fdot-${t}`}
              />
            </RadioGroup>
            <Checkbox
              defaultChecked
              aria-label={`checked ${t}`}
              data-testid={`fcheck-${t}`}
            />
          </Stack>
        );
        return t === "gradient" ? (
          <Banner
            key={t}
            tone="gradient"
            height="tall"
            aria-label="gradient banner"
            data-testid="ftone-gradient"
          >
            {fields}
          </Banner>
        ) : (
          <Section key={t} tone={t} padding="sm" data-testid={`ftone-${t}`}>
            {fields}
          </Section>
        );
      })}
    </>
  ),
  // A canvas or subtle Section inside a dark tone paints a light surface, so it
  // must bring the base roles back with it.
  "nested-tones": (
    <>
      {(["canvas", "inverse", "brand", "gradient"] as const).map((outer) => {
        const inner = (["canvas", "subtle"] as const).map((tone) => (
          <Section key={tone} tone={tone}>
            <Text data-testid={`ntext-${tone}-${outer}`}>Body</Text>
            <Text variant="caption" data-testid={`nmuted-${tone}-${outer}`}>
              Muted
            </Text>
            <Link href="#x" data-testid={`nlink-${tone}-${outer}`}>
              Link
            </Link>
            <Button data-testid={`nbutton-${tone}-${outer}`}>Act</Button>
          </Section>
        ));
        return outer === "gradient" ? (
          <Banner key={outer} tone="gradient">
            {inner}
          </Banner>
        ) : (
          <Section key={outer} tone={outer}>
            {inner}
          </Section>
        );
      })}
    </>
  ),
  // A raised and an outline Card inside every tone (S26, D-080): the raised one
  // restores the base roles, the outline one follows the tone around it.
  "card-tones": (
    <>
      {(["canvas", "subtle", "inverse", "brand"] as SectionTone[]).map((t) => (
        <Section key={t} tone={t} padding="sm" data-testid={`ctone-${t}`}>
          <Cluster gap="md" align="start">
            {(["raised", "outline"] as const).map((v) => (
              <Card key={v} variant={v} data-testid={`card-${v}-${t}`}>
                <CardHeader>
                  <CardTitle data-testid={`ctitle-${v}-${t}`}>Title</CardTitle>
                  <CardDescription data-testid={`cmuted-${v}-${t}`}>
                    Description
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Text data-testid={`ctext-${v}-${t}`}>Body</Text>{" "}
                  <Link href="#x" data-testid={`clink-${v}-${t}`}>
                    Link
                  </Link>
                </CardContent>
                <CardFooter>
                  <Button data-testid={`cprimary-${v}-${t}`}>Primary</Button>
                  <Button
                    variant="secondary"
                    data-testid={`csecondary-${v}-${t}`}
                  >
                    Secondary
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </Cluster>
        </Section>
      ))}
    </>
  ),
  // Tabs on a light and a dark tone, plus a vertical list.
  tabs: (
    <>
      {(["canvas", "inverse"] as SectionTone[]).map((t) => (
        <Section key={t} tone={t} padding="sm" data-testid={`ttone-${t}`}>
          <Tabs defaultValue="one">
            <TabsList aria-label={`Tabs on ${t}`}>
              <TabsTrigger value="one" data-testid={`tab-one-${t}`}>
                One
              </TabsTrigger>
              <TabsTrigger value="two" data-testid={`tab-two-${t}`}>
                Two
              </TabsTrigger>
              <TabsTrigger value="three" data-testid={`tab-three-${t}`}>
                Three
              </TabsTrigger>
            </TabsList>
            <TabsContent value="one">First panel</TabsContent>
            <TabsContent value="two">Second panel</TabsContent>
            <TabsContent value="three">Third panel</TabsContent>
          </Tabs>
        </Section>
      ))}
    </>
  ),
  "tabs-vertical": (
    <Tabs defaultValue="one" orientation="vertical">
      <TabsList aria-label="Vertical tabs">
        <TabsTrigger value="one" data-testid="vtab-one">
          One
        </TabsTrigger>
        <TabsTrigger value="two" data-testid="vtab-two">
          Two
        </TabsTrigger>
      </TabsList>
      <TabsContent value="one">First panel</TabsContent>
      <TabsContent value="two">Second panel</TabsContent>
    </Tabs>
  ),
  // Banner (S27): every tone with the roles a component reads inside it, the
  // heights, and the scrim over the lightest possible image.
  "state-layer": (
    <Stack gap="sm" align="start">
      <Button data-testid="before">Before</Button>
      <button type="button" className="ds-state-layer" data-testid="layer">
        State layer
      </button>
      <button
        type="button"
        className="ds-state-layer"
        data-dragged=""
        data-testid="dragged"
      >
        Dragged
      </button>
      <button
        type="button"
        className="ds-state-layer"
        disabled
        data-testid="off"
      >
        Disabled
      </button>
    </Stack>
  ),
  "banner-tones": (
    <>
      {(["canvas", "brand", "inverse", "gradient"] as const).map((t) => (
        <Banner
          key={t}
          tone={t}
          height="tall"
          aria-label={`${t} banner`}
          data-testid={`banner-${t}`}
        >
          <Stack gap="sm" align="start">
            <Text data-testid={`btext-${t}`}>Body text</Text>
            <Text variant="caption" data-testid={`bmuted-${t}`}>
              Muted text
            </Text>
            <Link href="#x" data-testid={`blink-${t}`}>
              Link
            </Link>
            <Cluster gap="sm">
              <Button data-testid={`bprimary-${t}`}>Primary</Button>
              <Button variant="secondary" data-testid={`bsecondary-${t}`}>
                Secondary
              </Button>
            </Cluster>
          </Stack>
        </Banner>
      ))}
    </>
  ),
  "banner-heights": (
    <>
      <Banner height="screen" aria-label="Screen" data-testid="banner-screen">
        <Text>Screen</Text>
      </Banner>
      <Banner height="tall" aria-label="Tall" data-testid="banner-tall">
        <Text>Tall</Text>
      </Banner>
    </>
  ),
  "banner-media": (
    <>
      {(["strong", "medium"] as const).map((s) => (
        <Banner
          key={s}
          height="tall"
          scrim={s}
          aria-label={`${s} scrim`}
          data-testid={`banner-${s}`}
          media={
            <img
              alt=""
              src={`data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#ffffff"/></svg>')}`}
            />
          }
        >
          <Text data-testid={`mtext-${s}`}>Text over a white image</Text>
        </Banner>
      ))}
    </>
  ),
  "banner-video": (
    <Banner
      height="tall"
      aria-label="Video"
      data-testid="banner-video"
      video={{
        src: "/missing.mp4",
        poster: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#cccccc"/></svg>')}`,
      }}
    >
      <Text>Video</Text>
    </Banner>
  ),
  // R31: a video Banner far below the fold must not download anything until it
  // is scrolled into view.
  "banner-video-far": (
    <>
      <div style={{ height: 3000 }} />
      <Banner
        height="tall"
        aria-label="Video"
        data-testid="banner-video"
        video={{
          src: "/missing.mp4",
          poster: `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8" fill="#cccccc"/></svg>')}`,
        }}
      >
        <Text>Video</Text>
      </Banner>
    </>
  ),
  // R22: a ThemeScope inside an ancestor that clips and transforms. The open
  // list must still be fully visible and clickable.
  "select-clip": (
    <div
      data-testid="clip"
      style={{
        transform: "translateX(40px)",
        overflow: "hidden",
        height: 120,
      }}
    >
      <ThemeScope
        theme="nature"
        vars={{ "--ds-surface-raised": "rgb(10, 20, 30)" }}
        data-testid="scope"
      >
        <Select defaultValue="a">
          <SelectTrigger aria-label="Letter" data-testid="trigger">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {["a", "b", "c", "d", "e", "f", "g", "h"].map((v) => (
              <SelectItem key={v} value={v} data-testid={`opt-${v}`}>
                Option {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ThemeScope>
    </div>
  ),
  // R18: Tabs and RadioGroup under an RTL ThemeScope.
  "rtl-tabs": (
    <ThemeScope theme="base" vars={{}} dir="rtl">
      <Tabs defaultValue="one">
        <TabsList aria-label="RTL tabs">
          <TabsTrigger value="one" data-testid="rtab-one">
            One
          </TabsTrigger>
          <TabsTrigger value="two" data-testid="rtab-two">
            Two
          </TabsTrigger>
          <TabsTrigger value="three" data-testid="rtab-three">
            Three
          </TabsTrigger>
        </TabsList>
        <TabsContent value="one">First panel</TabsContent>
      </Tabs>
      <RadioGroup defaultValue="a" aria-label="RTL radios">
        {["a", "b", "c"].map((v) => (
          <RadioGroupItem
            key={v}
            value={v}
            aria-label={`radio ${v}`}
            data-testid={`rradio-${v}`}
          />
        ))}
      </RadioGroup>
    </ThemeScope>
  ),
  // R19: every state indicator, for the forced-colours tests.
  states: (
    <Stack gap="md">
      <Tabs defaultValue="one">
        <TabsList aria-label="State tabs">
          <TabsTrigger value="one" data-testid="stab-one">
            One
          </TabsTrigger>
          <TabsTrigger value="two" data-testid="stab-two">
            Two
          </TabsTrigger>
          <TabsTrigger value="three" disabled data-testid="stab-off">
            Three
          </TabsTrigger>
        </TabsList>
      </Tabs>
      <Cluster gap="md">
        <Checkbox defaultChecked aria-label="on" data-testid="check-on" />
        <Checkbox aria-label="off" data-testid="check-off" />
        <Checkbox disabled aria-label="disabled" data-testid="check-disabled" />
        <RadioGroup defaultValue="a">
          <RadioGroupItem value="a" aria-label="a" data-testid="radio-on" />
          <RadioGroupItem value="b" aria-label="b" data-testid="radio-off" />
        </RadioGroup>
      </Cluster>
      <Select defaultValue="b">
        <SelectTrigger aria-label="Pick" data-testid="state-trigger">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a" data-testid="sopt-a">
            A
          </SelectItem>
          <SelectItem value="b" data-testid="sopt-b">
            B
          </SelectItem>
          <SelectItem value="c" disabled data-testid="sopt-c">
            C
          </SelectItem>
        </SelectContent>
      </Select>
    </Stack>
  ),
  controls: (
    <Stack gap="md">
      <Button data-testid="button">Button</Button>
      <Link href="#x" data-testid="link">
        Link
      </Link>
    </Stack>
  ),
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DirectionProvider dir={dir ?? "ltr"}>
      <div id="frame" style={{ width: width ? `${width}px` : "100%" }}>
        {cases[name] ?? <p>unknown case</p>}
      </div>
    </DirectionProvider>
  </StrictMode>,
);
