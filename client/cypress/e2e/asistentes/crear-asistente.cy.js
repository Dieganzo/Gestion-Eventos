describe('E2E - Crear asistente', () => {
  it('permite crear asistentes con RUT obligatorio, formato automatico y nombre opcional', () => {
    const nombreEvento = `TEST E2E Asistente ${Date.now()}`;
    const nombreAsistente = `Asistente E2E ${Date.now()}`;
    const rutAsistente = '12.345.678-9';

    cy.visit('/');

    cy.env(['ADMIN_CORREO', 'ADMIN_CONTRASENA']).then(
      ({ ADMIN_CORREO, ADMIN_CONTRASENA }) => {
        cy.get('#correo').type(ADMIN_CORREO);

        cy.get('#contrasena').type(ADMIN_CONTRASENA, {
          log: false
        });

        cy.contains('button', 'Iniciar sesion').click();

        cy.url().should('include', '/inicio');

        cy.contains('button', '+ Crear evento').click();

        cy.get('#nombreEvento').type(nombreEvento);
        cy.get('#descripcionEvento').type(
          'Evento creado para probar asistentes'
        );

        cy.contains('button', 'Crear').click();

        cy.contains('.tarjeta-evento', nombreEvento)
          .should('be.visible')
          .within(() => {
            cy.contains('a', 'Ver evento').click();
          });

        cy.url().should('include', '/eventos/');

        cy.contains('button', '+ Agregar asistente', {
          timeout: 10000
        }).click({ force: true });

        cy.get('#nombreAsistente').type(nombreAsistente);

        cy.get('#staffAsistente option')
          .should('have.length.greaterThan', 1)
          .eq(1)
          .invoke('val')
          .then((staffId) => {
            cy.get('#staffAsistente').select(staffId);
          });

        // Sin RUT, el navegador debe impedir enviar el formulario.
        cy.get('#rutAsistente').should('have.value', '');
        cy.get('button.modal-guardar').click();
        cy.get('#rutAsistente').should('match', ':invalid');
        cy.get('form.modal-contenido').should('be.visible');
        cy.contains('h3', nombreAsistente).should('not.exist');

        // Se escribe sin separadores y el campo agrega puntos y guion.
        cy.get('#rutAsistente')
          .type('123456789')
          .should('have.value', rutAsistente);
        cy.get('button.modal-guardar').click();
        cy.get('form.modal-contenido').should('not.exist');

        cy.contains('h3', nombreAsistente).should('be.visible');
        cy.contains('p', `RUT: ${rutAsistente}`).should('be.visible');

        // El segundo asistente se registra dejando el nombre vacio.
        cy.contains('button', '+ Agregar asistente').click({ force: true });
        cy.get('#nombreAsistente').should('have.value', '');
        cy.get('#rutAsistente')
          .type('1254856k')
          .should('have.value', '1.254.856-K');

        cy.get('#staffAsistente option')
          .should('have.length.greaterThan', 1)
          .eq(1)
          .invoke('val')
          .then((staffId) => {
            cy.get('#staffAsistente').select(staffId);
          });

        cy.get('button.modal-guardar').click();
        cy.get('form.modal-contenido').should('not.exist');

        cy.contains('p', 'RUT: 1.254.856-K')
          .closest('article')
          .within(() => {
            cy.contains('h3', 'Sin nombre registrado').should('be.visible');
          });
      }
    );
  });
});
