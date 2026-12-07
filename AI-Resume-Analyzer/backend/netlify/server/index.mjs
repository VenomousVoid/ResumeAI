import app from "../../server.js";

app.listen(process.env.PORT, "0.0.0.0", () => {
  console.log(
    `[Netlify] ResumeAI Express server listening on port ${process.env.PORT}`,
  );
});
