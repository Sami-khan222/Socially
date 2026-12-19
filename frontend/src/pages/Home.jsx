import Feed from '../components/Feed.jsx';

export default function Home() {
  return <Feed path="/posts" composer emptyTitle="Your feed is empty" emptyText="Be the first to share something with the community." />;
}
