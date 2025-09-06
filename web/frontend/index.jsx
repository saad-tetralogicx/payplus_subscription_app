import { createRoot } from "react-dom/client";
import {BrowserRouter} from "react-router-dom";
import "./index.css";
import "./custom.css";
import App from "./App";
import {AppBridgeProvider, PolarisProvider} from "./components";
import { PolarisVizProvider } from "@shopify/polaris-viz";
import "@shopify/polaris-viz/build/esm/styles.css";
import "@shopify/polaris-viz/build/cjs/styles.css";
import "./assets/css/RichTextEditor.css"
import './assets/css/quill.snow.css';
import './assets/css/quill-table-better.css';
import './assets/css/quill.core.css';
import './assets/css/quill.bubble.css';

const root = createRoot(document.getElementById("app"));
root.render(
    <PolarisProvider>
        <BrowserRouter>
            <AppBridgeProvider>
            <PolarisVizProvider themes={{
            StateBox: {
                chartContainer: {
                    sparkChartMinHeight: 20,
                }
            },
            BarChart: {
              chartContainer: {
                minHeight: 300,
              }
            },
            LineChart: {
              chartContainer: {
                minHeight: 300,
              }
            },
            DonutChart: {
              chartContainer: {
                minHeight: 250,
              }
            }
        }}>
          <App />
        </PolarisVizProvider>
            </AppBridgeProvider>
        </BrowserRouter>
    </PolarisProvider>
    );
