self.onmessage = async (event) => {
    const data = await event.data;
    console.log("Received data in worker: ", data)
}