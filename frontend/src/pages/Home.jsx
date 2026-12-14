import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-4xl font-bold mb-4">
        SkillBridge <span className="text-primary-600">AI</span>
      </h1>
      <p className="text-gray-500 max-w-xl mb-8">
        A skill-based, not certificate-based, placement readiness platform. Analyze skill gaps,
        follow a personalized learning roadmap, and get matched to jobs you're truly ready for.
      </p>
      <div className="flex gap-3">
        <Link to="/register" className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-2.5 rounded-md font-medium">
          Get Started
        </Link>
        <Link to="/login" className="border border-primary-600 text-primary-600 px-6 py-2.5 rounded-md font-medium">
          Login
        </Link>
      </div>
    </div>
  );
};

export default Home;
