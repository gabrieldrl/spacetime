import { clamp } from "./geometry";
import { isGalilean } from "./kinematics";

/**
 * The fastest one frame can move relative to another, as a fraction of c, so
 * its axes never fold onto the light line (θ stays just under 45°).
 */
export const MAX_BETA = 0.99;

export const clampBeta = (beta: number) => clamp(beta, -MAX_BETA, MAX_BETA);

/** The Lorentz factor, γ = 1 / √(1 − v²/c²). In Galilean relativity there's no γ: it's 1. */
export const gammaOf = (beta: number) => (isGalilean() ? 1 : 1 / Math.sqrt(1 - beta * beta));

/** The angle, in degrees, between a moving frame's axes and S's: tan θ = v/c. */
export const angleOf = (beta: number) => (Math.atan(beta) * 180) / Math.PI;

/** The v/c that tilts a frame's axes by `degrees`, kept within ±MAX_BETA. */
export const betaOf = (degrees: number) => clampBeta(Math.tan((clamp(degrees, -45, 45) * Math.PI) / 180));
