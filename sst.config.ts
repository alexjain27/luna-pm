/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: "luna-pm",
      removal: input?.stage === "production" ? "retain" : "remove",
      protect: input?.stage === "production",
      home: "aws",
      providers: {
        // Same region as the Neon project, to keep DB latency low
        aws: { region: "us-west-2" },
      },
    };
  },
  async run() {
    const bucket = new sst.aws.Bucket("Assets", {
      // No public access — all reads go through presigned URLs
      access: "none",
    });

    // Set per stage with: npx sst secret set <Name> <value> --stage <stage>
    const databaseUrl = new sst.Secret("DatabaseUrl");
    const nextAuthSecret = new sst.Secret("NextAuthSecret");

    const web = new sst.aws.Nextjs("Web", {
      link: [bucket],
      environment: {
        DATABASE_URL: databaseUrl.value,
        NEXTAUTH_SECRET: nextAuthSecret.value,
      },
    });

    return {
      url: web.url,
      bucketName: bucket.name,
    };
  },
});
