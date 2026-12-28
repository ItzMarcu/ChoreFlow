import { PROXY_URL } from "./utils/utils.js";

export function renderCalendar() {
    const dom = document.createElement('div');
    dom.innerHTML = `
        <div class="events-container">
            <!-- Esempio di event-card 
            <div class="event-card">
                <div class="event-card-date"> 21 <p class="event-card-date-month">Gennaio</p>
                <div class="event-card-content>
                    <p class="event-card-content-title"> Compleanno Mattia </p>
                    <p class= "event-card-content-description"> Pulire cucina e sala </p>
                </div>
            </div>
            -->

            <!-- Aggiungere qui tutte le event-cards -->

            <!-- Creazione di una event card -->
            <div class="rooms-settings-modal-create-room creation">
                <button type="button" id="create-event">Aggiungi un evento +</button> 
            </div>
        </div>
    `;

    dom.querySelector('button').addEventListener('click', async (e) => {
        e.preventDefault();
        // fare chiamata a proxy
    });

    return dom;
}