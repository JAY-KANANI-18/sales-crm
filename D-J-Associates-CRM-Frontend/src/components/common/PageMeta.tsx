import { Helmet, HelmetProvider } from "react-helmet-async";

const PageMeta = ({ title, description }: { title: string; description: string }) => (
  <Helmet>
    <title>{title}</title>
    <meta name="description" content={description} />
  </Helmet>
);

import {} from "react-toastify";

export const AppWrapper = ({ children }: { children: React.ReactNode }) => <HelmetProvider>{children}</HelmetProvider>;

export default PageMeta;
