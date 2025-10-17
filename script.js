const container = document.querySelector(".container");
const chatsContainer = document.querySelector(".chats-container");
const promptForm = document.querySelector(".prompt_form");
const promptInput = promptForm.querySelector(".prompt-input");
const fileInput = promptForm.querySelector("#file-input");
const fileUploadWrapper = promptForm.querySelector(".file-upload-wrapper");
const themeToggle = document.querySelector("#theme-toggle-btn");

//API Setup
const API_KEY = "AIzaSyDwsCsfWWxjp44qwesJz-qJOdd9GAtAi0Y";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

let typingInterval, controller;
//To attach file Data to API
let userData = { message: "" , file:{}};
//To store chat history
const chatHistory = [];

//Funtion to create mesage elements for user
//...Classes -> To add all provided class to element
const createMesgElement= (content, ...Classes) => {
    const div = document.createElement("div");
    div.classList.add("message",...Classes);
    div.innerHTML = content;
    return div;
}

// Scroll to the bottom of the container
const scrollToBottom = () => container.scrollTo({top: container.scrollHeight, behavior:"smooth"});


//Simulate typing effect for bot responses
const typingEffect = (text,textElement, botMesgDiv) => {
    textElement.textContent = " ";
    const words = text.split("");
    let wordIndex = 0;
    //Set an inteval to type each word
    typingInterval = setInterval(() => {
        if(wordIndex < words.length){
            textElement.textContent += (wordIndex === 0 ? "" : "") + words[wordIndex++];
            scrollToBottom();
            
        }else{
            clearInterval(typingInterval);
            //remove loading animation only after all the words are typed 
            
            botMesgDiv.classList.remove("loading");
            document.body.classList.remove("bot-responding");
            
            
        }
    }, 10)
}


//Make API call and generate the bot's response
const generateBotResponse = async (botMesgDiv) => {
    //Getting the bot message element
    const textElement = botMesgDiv.querySelector(".message-text");

    controller = new AbortController();

    //Add user message and file data to the history
    chatHistory.push({
        role: "user",
        // parts: [{ text: userMessage }]
        //This will include the attached file data along with the message in the chat history, aligned with Gemini's required parameters
        // parts:[{ text: userData.message}, ...API_KEY(userData.file.data ? [{ inline_data: (({ fileName, isImage, ...rest }) => rest) }] : [] )]
        parts: [
            { text: userData.message },
            ...(userData.file.data
                ? [
                    {
                        inline_data: {
                            mime_type: userData.file.mime_type,
                            data: userData.file.data
                        }
                    }
                ]
                : [])
        ]
    });
    try {
        const response = await fetch(API_URL, {
            //request methods
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ contents: chatHistory }),
            signal: controller.signal
        });
        //By attaching (signal) the controller to terminate the fetch resquest when the "stop response" button is clicked

        const data = await response.json();
        if (!response.ok) throw new Error(data.error.message);

        //the respnse contains markdown formatting, so we'll remove the extra aestricks since we're not using them
        // const responseText = data.candidates[0].content.parts[0].text.replace(/\*\*([^*]+)\*\*/g, "$1").trim();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
            || data?.candidates?.[0]?.content?.[0]?.text
            || "";

        const responseText = text
            // Remove markdown headings (#, ##, ###)
            .replace(/^#+\s*/gm, "")
            // Remove bold (**text**)
            .replace(/\*\*(.*?)\*\*/gs, "$1")
            // Remove italic (*text* or _text_)
            .replace(/[_*](.*?)[_*]/gs, "$1")
            // Remove bullet points and dashes at the start of lines
            .replace(/^\s*[-*]\s*/gm, "")
            // Remove backticks around code
            .replace(/`([^`]+)`/g, "$1")
            // Remove extra blank lines
            //   .replace(/\n{2,}/g, "\n")
            .trim();


        typingEffect(responseText,textElement, botMesgDiv);

        //Adding model response to chat history for better response
        chatHistory.push({ role: "model", parts: [{ text: responseText}]});
        console.log(chatHistory);


    } catch (error) {
        textElement.style.color = "#d62939";
        textElement.textContent = error.name === "AbortError" ? "Responce generation stopped" : error.message;
        botMesgDiv.classList.remove("loading");
        document.body.classList.remove("bot-responding");
        
    } finally {
        userData.file = {};
    }

}

// Handle Form Submition
const handleFormSubmit = (e) => {
    e.preventDefault();
    const userMessage = promptInput.value.trim();
    //document.body.classList.contains("bot-responding"); --> if the bot is still responding restrict the user from sending a new message  
    if(!userMessage || document.body.classList.contains("bot-responding")) return;

    //Clearing the prompt input once the message id added
    promptInput.value = "";

    //Adding user message in user Data object so tht it is visible on user chat container
    userData.message = userMessage;
    document.body.classList.add("bot-responding", "chats-active");

    //Hiding the file preview once the message is sent
    fileUploadWrapper.classList.remove("active","img-attachment","file-attachment");

    //Generate user message HTML and add in the chats container
    //after space attachments are added in the message wether it's img or other file  
    const userMesgHTML = `
        <p class="message-text"></p>

        ${userData.file.data ? (userData.file.isImage ?
            `<img src="data:${userData.file.mime_type};base64,${userData.file.data}" class="img-attachment" />` :
            `<div class="file-attachment">
        <span class="material-symbols-outlined">description</span>
        <span>${userData.file.fileName}</span>
     </div>`) : ""}

    `;

    const userMesgDiv = createMesgElement(userMesgHTML, "user-message");
    userMesgDiv.querySelector(".message-text").textContent = userMessage;
    chatsContainer.appendChild(userMesgDiv);
    scrollToBottom();
    setTimeout(() => {
        //Generate bot massage HTML and  add in the chats container in 600ms
        const botMesgHTML = `<img src="gemini-logo.webp" class="avatar"><p class="message-text">Just a sec..<p>`;
        const botMesgDiv = createMesgElement(botMesgHTML, "bot-message", "loading");
        chatsContainer.appendChild(botMesgDiv);
        scrollToBottom();
        generateBotResponse(botMesgDiv );
    },600);
}


//Handle input file chnage (file upload)
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if(!file) return;
    // console.log(file);

    const isImage = file.type.startsWith("image/");
    const reader = new FileReader();
    reader.readAsDataURL(file);
    
    reader.onload = (e) => {
        //Calearing the file input so users can rexelect the same file if they previously selected and canceled it
        fileInput.value = "";

        //Gemini only recieve the base64 string of the file
        const base64String = e.target.result.split(",")[1];
        fileUploadWrapper.querySelector(".filepreview").src = e.target.result;
        //Adding classes based on the file type to shaow or hide the file preview in the prompt, as we tested earlier
        fileUploadWrapper.classList.add("active", isImage ? "img-attached" : "file-attached");

        //store file data in user object --> see format in Gemini documentation
        userData.file = { fileName: file.name, data: base64String, mime_type:file.type, isImage}
    }
})

//Cancel file upload
document.querySelector("#cancel-file-btn").addEventListener("click", () => {
    //Clearing the dat once the upload is canceled or the response is generated
    userData.file = {};
    fileUploadWrapper.classList.remove("active", "img-attached" , "file-attached"); 
})

//stop ongoing bot response
document.querySelector("#stop-response-btn").addEventListener("click", () => {
    userData.file = {};
    controller?.abort();
    clearInterval(typingInterval);
    chatsContainer.querySelector(".bot-message.loading").classList.remove("loading");
    document.body.classList.remove("bot-responding");
})
//Delete all chats
document.querySelector("#delete-chats-btn").addEventListener("click", () => {
    chatHistory.length = 0;
    chatsContainer.innerHTML = ""; 
    document.body.classList.remove("bot-responding", "chats-active");
})

//Toggle dark/light theme
themeToggle.addEventListener("click", () => {
    const isLightTheme = document.body.classList.toggle("light-theme");

    // store actual theme name (light or dark)
    localStorage.setItem("themeColor", isLightTheme ? "light_mode" : "dark_mode");

    // update icon correctly
    themeToggle.textContent = isLightTheme ? "dark_mode" : "light_mode";
});


//Set initial theme from local storage
// read and apply saved theme on load
const savedTheme = localStorage.getItem("themeColor");

if (savedTheme === "light_mode") {
    document.body.classList.add("light-theme");
    themeToggle.textContent = "dark_mode";
} else {
    document.body.classList.remove("light-theme");
    themeToggle.textContent = "light_mode";
}

//Handle suggestion Click
document.querySelectorAll(".suggestion-item").forEach(item => {
    item.addEventListener("click", () => {
        //setting suggestion as prompt input value
        promptInput.value = item.querySelector(".text").textContent;
        //submitting the form
        promptForm.dispatchEvent(new Event ("submit"));
    });
})

promptForm.addEventListener("submit", handleFormSubmit);
promptForm.querySelector("#add-file-btn").addEventListener("click", () => fileInput.click());







