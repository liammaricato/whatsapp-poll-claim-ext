// -------------- Global variables --------------

const conversationEls = document.querySelectorAll('div#pane-side div[aria-colindex="2"]')
let showBubbleContent = false
let claimNext = false
let claimType = 'poll'
let claimMessageInput = ''

// -------------- Inject interactive elements --------------

const injectBubbleEl = document.createElement('div')
injectBubbleEl.id = 'claim-ext-bubble'
injectBubbleEl.innerHTML = `
    <img src="${chrome.runtime.getURL('icon.png')}" id="claim-ext-bubble-icon">
    <div id="claim-ext-bubble-content">
        <h3>Claim Extension</h3>
        <div id="claim-ext-bubble-content-body">
            <div id="claim-type-container">
                <h4>Claim type:</h4>
                <label for="claim-type-poll">Poll</label>
                <input type="radio" id="claim-type-poll" name="claim-type" ${claimType === 'poll' ? 'checked' : ''}>
                <label for="claim-type-thread">Thread</label>
                <input type="radio" id="claim-type-thread" name="claim-type" ${claimType === 'thread' ? 'checked' : ''}>
            </div>
            <div id="claim-thread-details-container">
                <label for="claim-message-input">Message to send</label>
                <input type="text" id="claim-message-input" name="claim-message-input" ${claimMessageInput ? 'value="' + claimMessageInput + '"' : ''}>
            </div>
            <button id="claim-next-btn">Claim next message</button>
        </div>
    </div>
`

document.body.appendChild(injectBubbleEl)

const bubbleEl = document.getElementById('claim-ext-bubble')
const bubbleContentEl = document.getElementById('claim-ext-bubble-content')
const claimTypePollEl = document.getElementById('claim-type-poll')
const claimTypeThreadEl = document.getElementById('claim-type-thread')
const claimThreadDetailsContainerEl = document.getElementById('claim-thread-details-container')
const claimMessageInputEl = document.getElementById('claim-message-input')
const claimNextBtn = document.getElementById('claim-next-btn')

bubbleEl.addEventListener('click', () => {
    if (showBubbleContent) {
        bubbleContentEl.style.display = 'none'
    } else {
        bubbleContentEl.style.display = 'flex'
    }
    showBubbleContent = !showBubbleContent
})

claimTypeThreadEl.addEventListener('change', (event) => {
    if (event.target.checked) {
        claimType = 'thread'
        claimThreadDetailsContainerEl.style.display = 'block'
    } else {
        claimType = 'poll'
        claimThreadDetailsContainerEl.style.display = 'none'
    }
})

claimTypePollEl.addEventListener('change', (event) => {
    if (event.target.checked) {
        claimType = 'poll'
        claimThreadDetailsContainerEl.style.display = 'none'
    }
})

claimMessageInputEl.addEventListener('change', (event) => {
    claimMessageInput = event.target.value
})

claimNextBtn.addEventListener('click', (event) => {
    event.stopPropagation()
    
    if (!claimNext) {
        console.log('Enabling claim next ' + claimType)
        claimNext = true
    } else {
        console.log('Disabling claim next ' + claimType)
        claimNext = false
    }

    injectBubbleEl.classList.toggle('active')
})

// -------------- MutationObserver --------------

// Set up MutationObserver to watch for new elements created
const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        if (!claimNext) return

        mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('message-in') && node.classList.contains('focusable-list-item')) {
                console.log('Claiming poll!')

                if (claimType === 'poll') {
                    claimPoll(node)
                } else {
                    claimThread(node)
                }

                claimNext = false
                injectBubbleEl.classList.toggle('active')
            }
        })
    })
})

// Start observing the document for changes
observer.observe(document.body, {
    childList: true,
    subtree: true
})

// -------------- Claim handlers --------------

function claimPoll(node) {
    if (!node.querySelector('span[data-icon="multi-select-icon-filled"]')) {
        return
    }

    setTimeout(() => {
        node.querySelector('input[type="checkbox"]').click()
    }, 100)
}

function claimThread(node) {
    const messageEl = node.querySelector('span.selectable-text')
    if (!messageEl.textContent.toLowerCase().includes('claim')) {
        return console.log('Message is not claimable!')
    }

    setTimeout(() => {
        // hover message to show dropdown btn
        mockMouseOver(messageEl);

        setTimeout(() => {
            // dropdown menu open
            node.querySelector('span[data-icon="ic-chevron-down-menu"]').click()

            setTimeout(() => {
                // start response
                document.querySelector('span[data-icon="reply-refreshed"]').click()

                // setTimeout(() => {
                    // type out message
                    // let inputEl = document.querySelector('div[aria-placeholder="Adicione uma resposta"]>p')
                    
                    // this doesnt work until the input is interacted with by the actual user, need to find a way to focus it programmatically
                    // setTimeout(() => {
                    //     inputEl.dispatchEvent(new InputEvent("beforeinput", {
                    //         inputType: "insertText",
                    //         data: claimMessageInput,
                    //         bubbles: true
                    //     }))
                    // }, 100)
                // }, 100)
            }, 100)
        }, 100)
    }, 3000)
}

// -------------- Event mocks --------------

function mockMouseOver(node) {
    const event = new MouseEvent('mouseover', {
        bubbles: true,
        cancelable: true,
        view: window
    })
    node.dispatchEvent(event)
}
