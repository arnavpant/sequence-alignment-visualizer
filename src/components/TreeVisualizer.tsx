"use client";
import React, { useEffect, useRef } from "react";
import * as d3 from "d3";
import { TreeNode } from "../../lib/tree";

function toD3Hierarchy(node: TreeNode) {
  return d3.hierarchy(node, (d: any) => d.children) as d3.HierarchyPointNode<TreeNode>;
}

export default function TreeVisualizer({ tree }: { tree?: TreeNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = "";
    if (!tree) return;

    const width = 1100;
    const height = 800;
    const margin = { top: 20, right: 40, bottom: 20, left: 160 };

    const nodeWidth = 180;
    const nodeHeight = 56;
    const verticalSpacing = 120; // depth spacing
    const duration = 450;

    const svg = d3
      .select(el)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .style("font", "12px Inter, Roboto, sans-serif")
      .style("background", "#fff");

    svgRef.current = svg.node() as SVGSVGElement;

    // main group with margin
    const g = svg
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    // zoom/pan
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on("zoom", (event: any) => {
        g.attr("transform", event.transform);
      });
    svg.call(zoom as any);

    // convert to hierarchy and initialize positions
    const root = toD3Hierarchy(tree) as any;

    // collapse helper: collapse all children initially? keep as expanded by default
    root.x0 = (width - margin.left - margin.right) / 2;
    root.y0 = 0;

    // tree layout - we will set vertical depth spacing manually
    const treeLayout = d3.tree().nodeSize([nodeWidth + 40, nodeHeight + 24]);

    // internal update function implementing smooth transitions
    function update(source: any) {
      // compute new tree layout
      treeLayout(root);

      // normalize y by depth to control vertical spacing
      const nodes = root.descendants();
      nodes.forEach((d: any) => {
        d.y = d.depth * verticalSpacing;
      });

      const links = root.links();

      // ----- NODES -----
      const nodeSelection = g.selectAll<SVGGElement, any>("g.node").data(nodes, (d: any) => d.data.name || (d.id = ++i));

      // enter
      const nodeEnter = nodeSelection
        .enter()
        .append("g")
        .attr("class", "node")
        .attr("transform", (d: any) => `translate(${source.x0},${source.y0})`)
        .style("opacity", 0)
        .on("click", (event: any, d: any) => {
          if (d.children) {
            d._children = d.children;
            d.children = null;
          } else if (d._children) {
            d.children = d._children;
            d._children = null;
          }
          update(d);
        });

      // background rectangle "card"
      nodeEnter
        .append("rect")
        .attr("width", nodeWidth)
        .attr("height", nodeHeight)
        .attr("x", -nodeWidth / 2)
        .attr("y", -nodeHeight / 2)
        .attr("rx", 8)
        .attr("ry", 8)
        .attr("fill", (d: any) => (d._children || d.children ? "#e6f7ff" : "#ffffff"))
        .attr("stroke", "#2b6cb0")
        .attr("stroke-width", 1.25)
        .attr("filter", "none");

      // node title
      nodeEnter
        .append("text")
        .attr("class", "nodetitle")
        .attr("text-anchor", "middle")
        .attr("y", -6)
        .attr("font-weight", 700)
        .attr("fill", "#062e42")
        .text((d: any) => d.data.name || "");

      // subtitle with leaves and branch length
      nodeEnter
        .append("text")
        .attr("class", "nodesub")
        .attr("text-anchor", "middle")
        .attr("y", 16)
        .attr("font-size", 11)
        .attr("fill", "#334155")
        .text((d: any) => {
          const leaves = d.leaves ? d.leaves().length : 0;
          const bl = d.data.length != null ? `${d.data.length.toFixed(2)}` : "";
          return `${leaves} leaf${leaves !== 1 ? "s" : ""}${bl ? " · " + bl : ""}`;
        });

      // tooltip title
      nodeEnter.append("title").text((d: any) => `${d.data.name || ""}\nLeaves: ${d.leaves().length}\nBranch: ${d.data.length != null ? d.data.length.toFixed(3) : ""}`);

      // update + merge
      const nodeUpdate = nodeEnter.merge(nodeSelection as any);

      // Transition nodes to their new position.
      nodeUpdate
        .transition()
        .duration(duration)
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`)
        .style("opacity", 1);

      // update rectangle fill based on collapsed state
      nodeUpdate.select("rect").transition().duration(duration).attr("fill", (d: any) => (d._children || d.children ? "#e6f7ff" : "#ffffff"));

      // exit
      const nodeExit = nodeSelection
        .exit()
        .transition()
        .duration(duration)
        .attr("transform", (d: any) => `translate(${source.x},${source.y})`)
        .style("opacity", 0)
        .remove();

      // ----- LINKS -----
      // path generator (curved elbow)
      const linkPath = (d: any) => {
        // draw an elbow / step path from source to target
        const sx = d.source.x;
        const sy = d.source.y;
        const tx = d.target.x;
        const ty = d.target.y;
        return `M${sx},${sy}C${sx},${(sy + ty) / 2} ${tx},${(sy + ty) / 2} ${tx},${ty}`;
      };

      const linkSelection = g.selectAll<SVGPathElement, any>("path.link").data(links, (d: any) => d.target.data.name || (d.target.id = ++i2));

      // enter links
      const linkEnter = linkSelection
        .enter()
        .insert("path", "g")
        .attr("class", "link")
        .attr("d", (d: any) => {
          // start at parent's previous position
          const o = { x: source.x0, y: source.y0 };
          const dFake: any = { source: o, target: o };
          return linkPath(dFake);
        })
        .attr("fill", "none")
        .attr("stroke", "#9ca3af")
        .attr("stroke-width", 1.2)
        .attr("stroke-opacity", 0.95);

      // update + transition links to new positions
      linkEnter
        .merge(linkSelection as any)
        .transition()
        .duration(duration)
        .attr("d", linkPath);

      // exit links
      linkSelection
        .exit()
        .transition()
        .duration(duration)
        .attr("d", (d: any) => {
          const o = { x: source.x, y: source.y };
          const dFake: any = { source: o, target: o };
          return linkPath(dFake);
        })
        .remove();

      // branch length labels at midpoint
      const labelSelection = g.selectAll<SVGTextElement, any>("text.linklabel").data(links, (d: any) => d.target.data.name || (d.target.id = ++i3));

      const labelEnter = labelSelection
        .enter()
        .append("text")
        .attr("class", "linklabel")
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .attr("fill", "#475569")
        .attr("opacity", 0)
        .text((d: any) => (d.target.data.length != null ? d.target.data.length.toFixed(2) : ""));

      labelEnter
        .merge(labelSelection as any)
        .transition()
        .duration(duration)
        .attr("x", (d: any) => (d.source.x + d.target.x) / 2)
        .attr("y", (d: any) => (d.source.y + d.target.y) / 2 - 6)
        .attr("opacity", 1);

      labelSelection
        .exit()
        .transition()
        .duration(duration)
        .attr("opacity", 0)
        .remove();

      // store old positions for transition
      nodes.forEach((d: any) => {
        d.x0 = d.x;
        d.y0 = d.y;
      });
    }

    // counters to generate keys when name missing
    let i = 0;
    let i2 = 0;
    let i3 = 0;

    // initialize collapsed state if any _children
    // (if some nodes were previously collapsed in input, respect them)
    root.each((d: any) => {
      if (d.depth && d.children && d.data._collapsed) {
        d._children = d.children;
        d.children = null;
      }
    });

    // initial render
    update(root);

    // resize handling - optional: keep simple
    const handleResize = () => {
      // currently no dynamic resize; could recompute sizes here
    };
    window.addEventListener("resize", handleResize);

    // cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      svg.remove();
    };
  }, [tree]);

  return <div ref={ref} />;
}