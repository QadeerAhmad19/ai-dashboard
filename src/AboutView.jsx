// Edit these lines with your own details
const ME = {
  name: "Qadeer Ahmed",
  university: "Arcada University",
  course: "Visualization of Information",
  programme: "MIND",
};

const Section = ({ title, children }) => (
  <section className="rounded-lg border border-slate-200 bg-white">
    <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-semibold">{title}</h2>
    <div className="space-y-3 p-5 text-[15px] leading-7 text-slate-700">{children}</div>
  </section>
);

const Source = ({ name, href, text }) => (
  <div>
    <a href={href} target="_blank" rel="noreferrer" className="font-medium text-teal-700 underline-offset-2 hover:underline">{name}</a>
    <p className="mt-0.5 text-sm leading-6 text-slate-600">{text}</p>
  </div>
);

export default function AboutView() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Section title="What this dashboard is about">
          <p>
            AI is everywhere in the news, but it is hard to tell how much of it is real activity and where
            it is actually happening. I built this dashboard to make that easier to see. Instead of reading
            long tables of figures, you can click through charts and a map and compare countries yourself.
          </p>
          <p>
            It looks at three things side by side: how much AI research is being published, how many
            companies use AI, and what the wider economy and internet access look like in each country.
          </p>
        </Section>

        <Section title="Questions it tries to answer">
          <ul className="list-disc space-y-1.5 pl-5">
            <li>How has AI research grown over the years, and which countries publish the most?</li>
            <li>How many businesses use AI today compared with a few years ago?</li>
            <li>Do richer countries produce more AI research?</li>
            <li>Does better internet access go together with more AI research?</li>
            <li>How much computing power does it now take to train a notable AI system?</li>
          </ul>
          <p>
            Each question has its own chart, picked because it suits the kind of answer: lines for change
            over time, bars for ranking countries, a map for geography and scatter plots for relationships.
          </p>
        </Section>

        <Section title="How to use it">
          <p>
            Pick a country and a year in the top bar and every chart updates. Your chosen country is
            highlighted in amber so you can find it among the rest. The map has its own indicator menu:
            internet use, GDP per capita, R&amp;D spending or population. Use the menu on the left to move
            between the overview and the more detailed pages.
          </p>
        </Section>

        <Section title="Please read the numbers with care">
          <p>
            A pattern on a chart is not proof of a cause. Large countries publish more papers simply
            because they are large, and wealthy countries tend to do many things more than poorer ones.
            The scatter plots show whether two things move together, not why.
          </p>
          <p>
            The data also has gaps. Some countries do not report every year, and the two sources do not
            always measure the same period. When a country has no value for the chosen year, the dashboard
            shows the most recent earlier value, and the map shows grey where there is nothing at all.
            Publication counts depend on how each source defines an AI paper, so treat the totals as a
            guide rather than an exact count.
          </p>
        </Section>

      </div>

      <aside className="space-y-6">
        <Section title="Where the data comes from">
          <Source name="Our World in Data" href="https://ourworldindata.org/"
            text="AI research publications, the share of companies using AI, and the computing used to train notable AI systems." />
          <Source name="World Bank Open Data" href="https://data.worldbank.org/"
            text="GDP per capita, internet users, R&D spending and population for each country." />
          <p className="text-sm text-slate-500">Both are loaded live, so the dashboard updates when the sources do.</p>
        </Section>

        
        <Section title="About me and the course">
          <p>
            I'm {ME.name}, a student at {ME.university}. This dashboard is my project for the course{" "}
            {ME.course}, part of {ME.programme}.
          </p>
          <p>
            The course is about turning data into pictures that people can actually read. That means
            choosing the right chart for the question, being honest about what the data can and cannot
            say, and designing so that a pattern stands out instead of getting buried in a table.
          </p>
          <p>
            I picked AI as the topic because it is talked about constantly, yet most people have never
            looked at the numbers behind it. Building this gave me hands-on practice with the whole
            process: finding public data, checking it for gaps, cleaning it up, and then choosing a
            visual form for each question.
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>Matching chart types to questions: lines, bars, maps and scatter plots</li>
            <li>Working with live data from public APIs</li>
            <li>Handling missing values and mismatched reporting years</li>
            <li>Building a responsive interface in React</li>
          </ul>
        </Section>

        <Section title="How it is built">
          <p className="text-sm leading-6">
            React with Vite, Recharts for the charts, React Leaflet for the map and Tailwind CSS for the
            styling. It runs in the browser and is hosted on Vercel.
          </p>
        </Section>
      </aside>
    </div>
  );
}