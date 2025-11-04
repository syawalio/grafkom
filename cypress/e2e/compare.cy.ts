describe("Compare page", () => {
  beforeEach(() => {
    cy.stubRasterApis();
  });

  it("redirects from home to the compare view", () => {
    cy.visit("/");
    cy.location("pathname", { timeout: 10000 }).should("eq", "/compare");

    cy.contains("Kendali Animasi").should("be.visible");
    cy.contains("Garis").should("be.visible");
    cy.contains("Lingkaran").should("be.visible");
    cy.contains("Ellipse").should("be.visible");
  });

  it("displays line raster statistics after generation", () => {
    cy.visit("/compare");
    cy.contains("Hitung Garis (Gradien, DDA, Bresenham)").click();

    cy.wait("@lineRaster");
    cy.wait("@lineRaster");
    cy.wait("@lineRaster");

    cy.get('[data-testid="line-stats-dda"]').within(() => {
      cy.contains("Langkah").siblings("span").should("have.text", "3");
      cy.contains("Pixel Digambar").siblings("span").should("have.text", "3");
    });

    cy.get('[data-testid="line-stats-bresenham"]').within(() => {
      cy.contains("Langkah").siblings("span").should("have.text", "4");
      cy.contains("Int Ops").siblings("span").should("have.text", "12");
    });
  });

  it("renders circle and ellipse stats when their rasters are requested", () => {
    cy.visit("/compare");

    cy.contains("Hitung Lingkaran (Midpoint)").click();
    cy.wait("@circleRaster");
    cy.get('[data-testid="circle-stats"]').within(() => {
      cy.contains("Langkah").siblings("span").should("have.text", "2");
      cy.contains("Simetri").siblings("span").should("have.text", "Octant");
    });

    cy.contains("Hitung Ellipse (Midpoint)").click();
    cy.wait("@ellipseRaster");
    cy.get('[data-testid="ellipse-stats"]').within(() => {
      cy.contains("Langkah").siblings("span").should("have.text", "2");
      cy.contains("Simetri").siblings("span").should("have.text", "Quadrant");
    });
  });
});
