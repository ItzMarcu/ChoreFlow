import { PROXY_URL, sleep } from "./utils/utils.js";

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

            <div class="rooms-settings-creation-modal hidden">
            <h3>Aggiungi un nuovo evento</h3>
            <p class="settings-item-desc">Potrai modificare i dettagli in seguito</p>
            <div class="create-house-confirmation">
                <span class="settings-item-title"> Titolo dell'evento</span>
                <input type="text" placeholder="Festa di compleanno" id="event-title" required>
                
                <span class="settings-item-title"> Descrione dell'evento</span>
                <input type="text" placeholder="Descrivi brevemente l'evento" id="event-description" required>

                <span class="settings-item-title"> Data dell'evento </span>
                <input type="date" id="event-date" required> <!-- Controllare il CSS di questa parte -->

                <div class="rooms-settings-creation-modal-buttons"> 
                    <button type="button" id="back" class="important">Indietro</button>
                    <button type="button" id="confirm-event-creation">Crea evento!</button>
                </div>
            </div>

            <div class="toast hidden">
                <p id="info"></p>
            </div>
        </div>
        </div>
    `;

    /** Creazione di un evento */
    dom.querySelector('#create-event').addEventListener('click', (e) => {
        e.preventDefault();
        dom.querySelector('.rooms-settings-creation-modal').classList.remove('hidden');
    });

    /** Conferma di creazione evento */
    dom.querySelector('#confirm-event-creation').addEventListener('click', async (e) => {
        e.preventDefault();

        const title = dom.querySelector('#event-title').value.trim() ?? '';
        const description = dom.querySelector('#event-description').value.trim() ?? '';
        const date = dom.querySelector('#event-date').value.trim() ?? '';
        
        if (!title || !description || !date) {
            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = 'Tutti i campi devono essere compilati';

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }
        
        const creator = localStorage.getItem('nome') ?? '';
        if (!creator) {
            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = 'Errore durante il recupero del nome del creatore';

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }

        /** Chiama la proxy */
        // POST api/create_event
        const response = await fetch(`${PROXY_URL}/api/create_event`, {
            method: 'POST',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                datetime: date,
                title: title, 
                description: description, 
                house_url: localStorage.getItem('house_url'),
                creator: creator,
            })
        });

        if (!response.ok) {     
            console.log((await response.json()).error); // da eliminare in prod

            dom.querySelector('.toast').classList.remove('hidden');
            dom.querySelector('#info').innerHTML = "Errore durante la creazione dell'evento";

            await sleep(3500);

            dom.querySelector('.toast').classList.add('hidden');
            dom.querySelector('#info').innerHTML = '';

            return;
        }  

        const event = (await response.json()).event;
        console.log(event);

        // updateList(event);
        dom.querySelector('.toast').classList.remove('hidden');
        dom.querySelector('#info').innerHTML = 'Evento creato con successo!';

        await sleep(3500);

        dom.querySelector('.toast').classList.add('hidden');
        dom.querySelector('#info').innerHTML = '';

        console.info('Evento creato correttamente');
    
    });

    /** Quando si preme il tasto indietro */
    dom.querySelector('#back').addEventListener('click', (e) => {
        dom.querySelector('.rooms-settings-creation-modal').classList.add('hidden');
        return;
    });



    /** ================== UTILS ================= */
    function updateList(event) {

    }

    return dom;
}