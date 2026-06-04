# Smart Waste Optimizer

A highly visual, interactive, educational React web application that simulates a smart city's waste collection system. It demonstrates how graph algorithms (Dijkstra's Shortest Path, Traveling Salesperson approximations) can optimize garbage collection routes in real-time.

![Smart Waste Optimizer Dashboard](https://via.placeholder.com/800x450.png?text=Smart+Waste+Optimizer)

## Features

*   **Interactive City Map:** An SVG-based graph visualization where nodes represent smart bins and edges represent roads with varying distances.
*   **Real-time Simulation Loop:** Bins fill up dynamically over time based on simulated population density and growth rates.
*   **Intelligent Routing:** Multiple garbage trucks are automatically dispatched to collect waste from high-priority bins using heuristics to approximate the Traveling Salesperson Problem (TSP) for cluster routing and Dijkstra's algorithm for node-to-node navigation.
*   **Algorithm Visualization Modes:** Dedicated modes to step through and visually explain Dijkstra's algorithm (relaxing edges, maintaining priority queues) and TSP route selections.
*   **Live Analytics Dashboard:** Utilizes Recharts to display live statistics including Bin Fill Levels, Priority Scores, Bin Status Distributions, and Distance Optimization savings.
*   **Priority Queue Ranking:** A live, animated table sorting bins by priority (a weighted calculation of fill level and population density).
*   **Dark Theme UI:** A sleek, modern "command center" aesthetic built with Tailwind CSS and animated with Framer Motion.

## Tech Stack

*   **React 18**
*   **TypeScript**
*   **Vite** (Build Tool)
*   **Tailwind CSS** (Styling)
*   **Zustand** (State Management)
*   **Framer Motion** (Animations)
*   **Recharts** (Data Visualization)
*   **Lucide React** (Icons)

## Getting Started

Everything runs entirely in the browser. There is no backend required.

### Prerequisites

*   Node.js (v18 or higher recommended)
*   npm

### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/smart-waste-optimizer.git
    cd smart-waste-optimizer
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the development server:**
    ```bash
    npm run dev
    ```

4.  Open your browser and navigate to the URL provided by Vite (usually `http://localhost:5173`).

> Vite is configured to open your default browser automatically. If you want Chrome to open by default, make Chrome your operating system default browser in Windows Settings → Apps → Default apps → Web browser.

### Building for Production

To create a production build:

```bash
npm run build
```

The optimized files will be generated in the `dist` directory.

## Usage Guide

1.  **Generate City:** Click the "Generate City" button in the top navigation bar to create a new random graph topology representing a city district.
2.  **Start/Pause Simulation:** Use the Play/Pause controls to manage the flow of time. As time passes, bins will fill up.
3.  **Speed Controls:** Adjust the simulation speed (1x, 2x, 5x) using the speed toggle.
4.  **Main Mode:** The default mode where the system automatically dispatches multiple trucks to collect high-priority waste.
5.  **Dijkstra Mode:** Switches the map to a focused visualization of Dijkstra's algorithm, demonstrating the shortest path calculation between a start and target node.
6.  **TSP Mode:** Switches the map to visualize the route optimization process across a randomly selected set of bins.
