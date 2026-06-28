const sendEmail = async(email)=>{
    await new Promise((resolve, reject) => {
        setTimeout(() => {
            console.log(`Email sent to ${email} successfully!`);
            resolve();
        }, 5000);
    });
}

export default sendEmail;
// This function simulates sending an email by using a timeout. It takes an email address as an argument and logs a message after 5 seconds to indicate that the email has been sent successfully.