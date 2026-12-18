import { Grid, Heading, Stack, Tabs, TabsContent, TabsList, TabsTrigger, Text } from "@puranderdua/ui";

import { menus } from "./content";

export const Menu = () => (
  <Tabs defaultValue={menus[0].id}>
    <TabsList aria-label="Menus" className="justify-center">
      {menus.map((menu) => (
        <TabsTrigger key={menu.id} value={menu.id}>
          {menu.label}
        </TabsTrigger>
      ))}
    </TabsList>
    {menus.map((menu) => (
      <TabsContent key={menu.id} value={menu.id} className="pt-10">
        <Text variant="lead" className="mb-10 text-center text-ds-text-muted">
          {menu.note}
        </Text>
        <Grid minItemWidth="md" gap="xl" className={menu.courses.length === 1 ? "mx-auto max-w-md" : undefined}>
          {menu.courses.map((course) => (
            <Stack key={course.title} gap="lg">
              <Heading as="h3" variant="h2" className="border-b border-ds-border pb-3 italic text-ds-text-accent">
                {course.title}
              </Heading>
              <Stack as="ul" gap="lg">
                {course.dishes.map((dish) => (
                  <li key={dish.name}>
                    <div className="flex items-baseline justify-between gap-4">
                      <Heading as="h4" variant="h3">
                        {dish.name}
                      </Heading>
                      {dish.price && <Text as="span">£{dish.price}</Text>}
                    </div>
                    <Text className="text-ds-text-muted">{dish.detail}</Text>
                  </li>
                ))}
              </Stack>
            </Stack>
          ))}
        </Grid>
      </TabsContent>
    ))}
  </Tabs>
);
