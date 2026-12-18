import { Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from "@puranderdua/ui";

import { sizes, type Size } from "./data";

const features = [
  "Padded laptop sleeve",
  "Water-resistant recycled nylon",
  "Front pocket for keys and cables",
  "Two side pockets for bottles",
];

const delivery = [
  "Free standard delivery on orders over £75, in 2 to 4 working days",
  "Next-day delivery £6.50 if you order before 2pm",
  "Free returns within 30 days, unused and with tags",
  "Two-year guarantee on seams and zips",
];

const specs = [
  ["Dimensions", "dimensions"],
  ["Weight", "weight"],
  ["Fits", "fits"],
] as const;

const Bullets = ({ items }: { items: string[] }) => (
  <ul className="list-disc space-y-2 pl-5 text-ds-body">
    {items.map((item) => <li key={item}>{item}</li>)}
  </ul>
);

export const Details = ({ size }: { size: Size }) => (
  <Tabs defaultValue="about">
    <TabsList aria-label="Product details">
      <TabsTrigger value="about">About</TabsTrigger>
      <TabsTrigger value="specs">Specs</TabsTrigger>
      <TabsTrigger value="delivery">Delivery and returns</TabsTrigger>
    </TabsList>
    <TabsContent value="about">
      <Stack gap="md" className="max-w-prose pt-4">
        <Text>
          An everyday pack for the commute and the weekend. The wide opening lets you see everything
          at once, and the padded back keeps its shape when the bag is half empty.
        </Text>
        <Bullets items={features} />
      </Stack>
    </TabsContent>
    <TabsContent value="specs">
      <table className="mt-4 w-full max-w-xl text-left text-ds-body">
        <caption className="sr-only">Specifications by size</caption>
        <thead>
          <tr className="border-b border-ds-border">
            <td />
            {sizes.map((s) => (
              <th key={s.id} scope="col" className="py-2">
                {s.name}
                {s.id === size.id && " (selected)"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {specs.map(([label, key]) => (
            <tr key={key} className="border-b border-ds-border">
              <th scope="row" className="py-2 pr-4 font-normal text-ds-text-muted">{label}</th>
              {sizes.map((s) => <td key={s.id} className="py-2 pr-4">{s[key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </TabsContent>
    <TabsContent value="delivery">
      <div className="pt-4">
        <Bullets items={delivery} />
      </div>
    </TabsContent>
  </Tabs>
);
