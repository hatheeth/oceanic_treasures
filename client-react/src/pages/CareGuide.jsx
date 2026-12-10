// src/pages/CareGuide.jsx
import InfoPage, { Section, List } from "../components/InfoPage";

export default function CareGuide() {
  return (
    <InfoPage
      title="Product care"
      intro="A little care keeps your treasures looking their best. This is general guidance, so if a piece comes with its own instructions, follow those."
    >
      <Section title="Ceramic & stoneware">
        <List>
          <li>Wash gently by hand with warm water and mild soap.</li>
          <li>Avoid abrasive scrubbers, and sudden changes in temperature.</li>
          <li>Unglazed areas can absorb moisture, so dry them well.</li>
        </List>
      </Section>

      <Section title="Porcelain">
        <List>
          <li>Hand wash gently. Pearl and lustre glazes can wear in a dishwasher or with abrasive cleaners.</li>
          <li>Dry with a soft cloth and store with a layer of cloth between stacked pieces.</li>
        </List>
      </Section>

      <Section title="Glass">
        <List>
          <li>Wash in warm water, never hot, and avoid sudden temperature changes.</li>
          <li>Small bubbles and swirls in sea-glass and hand-blown pieces are part of how they're made.</li>
          <li>Decorative glass isn't meant for hot liquids unless the product says so.</li>
        </List>
      </Section>

      <Section title="Brass">
        <List>
          <li>Raw brass darkens naturally over time. Many people love the patina.</li>
          <li>For a bright shine, polish with a soft cloth and a little brass polish, then dry well.</li>
          <li>Keep it dry when it isn't in use.</li>
        </List>
      </Section>

      <Section title="Seagrass">
        <List>
          <li>Wipe with a lightly damp cloth and let it air dry. Don't soak it.</li>
          <li>Keep it out of long, direct sun, which can fade the colour.</li>
          <li>Don't place hot pots or pans directly on it.</li>
        </List>
      </Section>

      <Section title="Candle holders & incense holders">
        <List>
          <li>Never leave a burning candle or incense unattended, and keep it away from anything that can catch fire.</li>
          <li>Let the piece cool completely before cleaning. To remove wax, place it in the freezer for an hour and lift it out.</li>
          <li>Empty incense ash once it is fully cool.</li>
        </List>
      </Section>

      <Section title="Handling fragile pieces">
        <List>
          <li>Display them on a stable surface, away from edges, and out of reach of pets and small children.</li>
          <li>Lift pieces with two hands from underneath rather than by a rim or handle.</li>
          <li>Keep any original packaging if you'll be moving or gifting the piece.</li>
        </List>
      </Section>
    </InfoPage>
  );
}