export const dateFormatter = (dateString) => {
    if (!dateString) return null;

    const date = new Date(dateString);

    const istDate = new Date(
        date.toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );

    let hours = istDate.getHours();
    const minutes = istDate.getMinutes().toString().padStart(2, "0");

    const ampm = hours >= 12 ? "PM" : "AM";

    hours = hours % 12;
    if (hours === 0) hours = 12;

    const day = istDate.getDate().toString().padStart(2, "0");
    const month = istDate.toLocaleString("en-GB", { month: "short" });
    const year = istDate.getFullYear();

    return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
};