
const minYear = 2005
const favorite = "CRS-13"

describe('QA testing spec', () => {
  it('passes', () => {
    // Set the intercept for the API
    cy.intercept({
      method: 'GET', 
      url: 'https://api.spacexdata.com/v3/rockets'
    }).as('rockets')
    cy.visit('https://csb-x6dpt1.netlify.app/');

    // Waits for response and validates amount of rockets
    cy.wait('@rockets').then((intercept) => {
      expect(intercept.response.body).to.have.length(4)

      // Validates if the rockets min flight date is 2005
      intercept.response.body.forEach((rocket) => {
        let flight = parseInt(rocket.first_flight)
        expect(flight).to.be.greaterThan(minYear)
      })

      // Types in the searchbox the text "CRS" and validates there are 3 pages
      cy.get('input[type="text"]').type("crs")
      cy.get('div.pagination').find('div').should('have.length',3)

      // Goes to page 2 and looks for a div containing CRS-13 
      // to click on the star icon to set it as favorite
      cy.get('div.pagination div').eq(1).click()
      cy.contains('div', favorite).find('svg').click()
      
      cy.get('div.tabs div').contains("Favorites").click()

      cy.contains('div', favorite).should('exist')
      cy.contains('div', favorite).find('svg').click().then(($notActive) => {
        expect($notActive).to.not.have.class('active')
      })

      cy.reload()
      cy.get('input[type="text"]').type("crs")
      // Goes to page 2 and looks for a div containing CRS-13 
      // to click on the star icon to set it as favorite
      cy.get('div.pagination div').eq(1).click()
      cy.contains('div', favorite).find('svg').then(($favorite) => {
        if(expect($favorite).to.not.have.class('active')) {
          cy.contains('div', favorite).find('svg').click()
        }
      })
    })
  })
})
