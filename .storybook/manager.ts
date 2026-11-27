import { addons } from "storybook/manager-api";
import { create } from "storybook/theming/create";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "@primecoderin/fast-ui-react",
    brandUrl: "https://github.com/primecoderIN/fast-ui-react",
    brandTarget: "_blank",
    colorPrimary: "#00c5c1",
    colorSecondary: "#007d79",
  }),
});
