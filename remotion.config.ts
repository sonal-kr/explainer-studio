// Studio + CLI settings. Cloud renders (coldframe) pass their own flags.
import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
