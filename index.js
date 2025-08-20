
const container = document.querySelector("#root");
const tooltip = document.createElement("div");
tooltip.setAttribute("id", "tooltip");
tooltip.setAttribute("class", "frame");
document.body.appendChild(tooltip);
const dataUrl = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json";

async function getData(dataBase) {
    try {
        const response = await fetch(dataBase);
        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }
        return result = await response.json();
    } catch (error) {
        console.error("Error type:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        return null;
    }
}

function createBarChart(data) {
    const height = 400;
    const margin = {
        "top": 40,
        "right": 40,
        "bottom": 40,
        "left": 40
    };
    const width = 800;
    const values = data["data"].map(d => d[1]);

    // Declare the x (horizontal position) scale.
    const x = d3.scaleUtc()
    .domain([new Date(data["from_date"]), new Date(data["to_date"])])
        .range([margin["left"], width - margin["right"]]);

    // Declare the y (vertical position) scale.
    const y = d3.scaleLinear()
    .domain([0, d3.max(values)])
        .range([height - margin["bottom"], margin["top"]]);

    // Create the SVG container.
    const svg = d3.create("svg")
    .attr("width", width)
        .attr("height", height)
        .attr("viewBox", [0, 0, width, height])
        .attr("style", "max-width: 100%; height: auto;");

    // Add a rect for each bar.
    svg.append("g")
    .attr("fill", "steelblue")
        .selectAll("rect")
        .data(data["data"].map(d => d))
        .join("rect")
        .attr("class", "bar")
        .attr("data-date", (d) => new Date(d[0]).toISOString().split("T")[0])
        .attr("data-gdp", (d) => d[1])
        .attr("x", (d) => x(new Date(d[0])))
        .attr("y", (d) => y(d[1]))
        .attr("height", (d) => y(0) - y(d[1]))
        .attr("width", (width - margin["left"] - margin["right"]) / data["data"].length)
        .on("mouseover", (event, d) => {
            const tooltip = document.querySelector("#tooltip");
            tooltip.setAttribute("data-date", d[0]);
            tooltip.setAttribute("style",
                `left: ${event.pageX + 10}px;
                top: ${event.pageY - 28}px;
                visibility: visible;
                opacity: 1;
                display: flex;
                flex-flow: column;
                align-items: center;
                justify-content: center;`
            );
            tooltip.innerHTML = `
                <p>Date: ${d[0]}</p>
                <p>GDP: $${d[1].toFixed(1)} Billion</p>`;
        })
        .on("mouseout", () => {
            const tooltip = document.querySelector("#tooltip");
            tooltip.setAttribute("style", "visibility: hidden; opacity: 0; transition: opacity 1s;");
        });

    // Add the x-axis and label.
    svg.append("g")
    .attr("id", "x-axis")
        .attr("transform", `translate(0,${height - margin["bottom"]})`)
        .call(d3.axisBottom(x).tickSizeOuter(0))
        .call(g => g.append("text")
        .attr("x", width - margin["right"])
            .attr("y", 30)
            .attr("fill", "currentColor")
            .attr("text-anchor", "end")
            .text(data["column_names"][0]));

    // Add the y-axis and label, and remove the domain line.
    svg.append("g")
    .attr("id", "y-axis")
        .attr("transform", `translate(${margin["left"]},0)`)
        .call(d3.axisLeft(y))
        .call(g => g.append("text")
        .attr("x", -margin["left"])
            .attr("y", 30)
            .attr("fill", "currentColor")
            .attr("text-anchor", "start")
            .text(data["column_names"][1]));

    // Return the SVG element.
    return svg.node();
}

async function main() {
    const dataSet = await getData(dataUrl);
    const svg = createBarChart(dataSet);
    container.appendChild(svg);
}

main();
