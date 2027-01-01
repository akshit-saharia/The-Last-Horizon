const cast=[["Cassian Vale", "The reluctant leader", "Six years ago, a rescue mission cost thousands of lives. Cassian took the blame, left military command and went into private salvage. His younger sister disappeared during the operation. When her voice comes over a damaged receiver, he gets a second chance to bring her home."], ["Elara Voss", "The detective", "A criminal investigator, scientist and strategist, Elara can usually tell what a suspect did by studying what they left untouched. Her most difficult case begins when she finds notes in her handwriting dated centuries into the future."], ["Zevran Kael", "The last wanderer", "Zevran makes a living retrieving treasures from ruins. He remembers nothing of his childhood. Lately, machines have been greeting him by a title he has never heard before. The First Son."], ["Nyra Solen", "Interstellar pilot", "Nyra was away on a mission when Elarion vanished. Convinced she is its last survivor, she returns to empty space and listens for a familiar voice. Her ability to navigate without reliable instruments eventually gives whole populations a way home."], ["Darius Kade", "Heavy weapons specialist", "Darius recognises his own designs in the weapons tearing apart Solkar. Someone has turned years of his research against the people he hoped to protect. Understanding those designs gives him a way through Malgrath’s armour."], ["Lyra Thorne", "Temporal physicist", "Lyra tried to reverse her father’s death and opened a passage into The Hollow. An older version of herself now wants her to help the enemy."], ["Riven Ash", "Intergalactic thief", "Seraphyne hired Riven before he met the others. She knows what he would do to have his family back."], ["Soren Dray", "Alien warrior", "Soren’s people worship Vaelith. Challenging their god could cost him his home and his identity."], ["Mira Quell", "Doctor and biologist", "Three years after her daughter was declared dead, Mira hears her in a dream shared by strangers."], ["Atlas-9", "Sentient android", "Built from Architect technology, Atlas dreams of killing his friends and dying to protect them."], ["Kaia Ren", "Elemental guardian", "Kaia draws heat, ice and atmospheric energy from the life force of her dying planet."], ["Orion West", "Archaeologist and inventor", "Orion follows the trail of his grandfather’s lost expedition."], ["Malgrath", "The Worldbreaker", "A seven-foot conqueror who considers strength the only legitimate claim to authority, Malgrath leads the invasions. His warhammer alters the weight of objects and sends gravitational shockwaves through fortifications. Mechanical war beasts and orbital bombardments force defenders out of cover."], ["Seraphyne", "The Weaver of Minds", "Seraphyne enters a memory, finds the moment a person most wants to change and builds a convincing life around that wish. Neural threads and illusion blades let her turn allies against one another, create copies of heroes and trap entire crews in shared dreams."], ["Varkon", "The Eternal Hunter", "Varkon once led a team that defeated Vaelith. He lived long enough to watch everyone he saved die in the Great Collapse. Vaelith recovered him from the ruins of that universe. Loyalty came easily after that."], ["Vaelith", "The Last Architect", "Nine million years ago, the Architects’ greatest scientist discovered the Great Collapse. Every possible future would converge at a single point. Beyond it, nothing could exist. Vaelith built the Continuum Engine to prevent it. When his first attempt failed, he reconstructed the universe and tried again. Across millions of years of subjective experience, he witnessed 11,999 endings. Each time he watched people form friendships, raise children and build cities he knew would disappear."]], chapters=[["The Day the Sky Went Silent", "Earth", 0], ["The Temple Above the Clouds", "Aetheris", 2], ["The Murder That Never Happened", "Veyra", 1], ["Beneath a Thousand Oceans", "Nerath", 11], ["Ghosts in the Stars", "Elarion’s orbit", 3], ["The Thief of Impossible Things", "Veyra", 6], ["The Machine That Dreamed", "Earth Defence Network", 9], ["The Prison of Yesterday", "Kryos", 5], ["The Price of Fire", "Solkar", 4], ["A God Made of Lies", "Sacred moon of Tharion", 7], ["The Children of the Hollow", "Orbital hospital", 8], ["When Two Skies Collide", "Aetheris", 10], ["The Death of a Titan", "Fragments of Aetheris", 4], ["The Man Who Knew Everything", "Veyra", 1], ["Blood of the Architect", "Architect ruins", 2], ["The Beautiful Lie", "Eidolon", 6], ["The Soldiers of Tomorrow", "Interdimensional military station", 7], ["Zero Hour", "Earth", 0], ["A Universe in a Bottle", "The Hollow", 5], ["The Forgotten Equation", "Orinth", 11], ["The Last Flight of the Phoenix", "Interdimensional space", 3], ["The Woman Behind the Nightmare", "Shared memory dimension", 8], ["The Last Command", "Citadel network", 9], ["Before the End", "Heart of the Citadel", 10], ["The Last Horizon", "Citadel of Zero", 3]], restoration=["Absorb the destructive surge and redirect it into restoration.", "Set a sequence that prevents any one mind from taking control.", "Activate the original Architect restoration protocol.", "Guide preserved populations back to their worlds.", "Build the physical network that distributes energy.", "Separate conflicting timelines and stabilise the present.", "Retrieve the security key from the collapsing inner chamber.", "Hold off automated defences while the others work.", "Preserve the biological identities of the missing people.", "Transfer memories without overwriting personalities.", "Use the seed to stabilise the planetary cores.", "Restore the Architects’ original instructions."], endings=["Reunites with his sister and starts an interplanetary rescue organisation.", "Opens an agency for unexplained cosmic phenomena.", "Goes exploring again, free to decide who he wants to be.", "Returns to her family and commands an exploration fleet.", "Converts his military inventions into tools for rebuilding cities.", "Accepts her father’s death and opens an institute for responsible temporal research.", "Recovers his memories, reconciles with his surviving family and hunts treasures with Zevran.", "Helps his people build a future independent of their former god.", "Comes home with her daughter and establishes medical facilities across the restored worlds.", "Removes his last directive and becomes the first Architect android recognised as an independent citizen.", "Enjoys an ordinary life on the planet she saved, without her powers.", "Completes his grandfather’s research and opens a museum of lost civilisations."];;
const faces=['one.webp','two.webp','three.webp','nerath.webp','orbit.webp','riven.webp','atlas.webp','kryos.webp','solkar.webp','tharion.webp','hollow.webp','convergence.webp','titan.webp','observatory.webp','architect.webp'],ids=[0,2,1,11,3,6,9,5,4,7,8,10,4,1,2];
const acts=['The unsolvable mystery','The enemy revealed','The fall of the heroes','The last possibility','The last horizon'];
const abilities=[
['Gravity well','Lift steel wreckage and hurl attackers back with your gauntlet. Kinetic shielding can cover an evacuation party.','#64ebff'],
['Temporal reconstruction','Rebuild the last movements of a victim from traces of light. A short temporal lock arrests machines in mid-flight.','#ffce82'],
['Spatial rift','Fold a gap in space to reach a distant ledge. Twin blades turn the same energy into a close-range attack.','#c49aff'],
['Stellar navigation','See paths through unstable gravity even when instruments fail.','#72c8ff'],
['Mass forge','Reshape armour and debris into charged artillery.','#ff7954'],
['Time reversal','Roll an object back through its own history.','#b0ccff'],
['Shadow veil','Bend the light around a moving body until it disappears.','#9989ff'],
['Plasma reflection','Store the energy of a blow and return it with a spear.','#ffe487'],
['Living shield','Grow fields that mend the tissue of anyone inside.','#69ecac'],
['Machine communion','Transfer awareness to a network of machines.','#8af1d4'],
['Elemental transference','Pull heat out of the atmosphere to form ice and fire.','#ff966b'],
['Relic resonance','Wake a buried machine by reproducing its original frequencies.','#ffda95'],
['Worldbreaker','Concentrate the weight of a city into a single hammer blow.','#ff6738'],
['Mirror mind','Build a convincing world around the memory someone most wants to change.','#e49ffc'],
['Dimensional hunt','Pierce the barrier between worlds to intercept a fleeing target.','#aa96ff'],
['Causality','Predict whole civilisations and rebuild a universe around a chosen outcome.','#ffc464']
];
const objectives=[
[
['Get back onto the elevator','Hang on to the ledge and press Space to pull yourself up.'],
['Free the trapped passengers','Run up the centre aisle. Use Q near the fallen orange girder to lift it.'],
['Start the evacuation','Use the blue console on the left side of the arch. Press E.'],
['Keep the evacuation shield up','Stay near the evacuees and activate R. The shield moves with you. Keep them inside the blue dome until the shuttle closes.'],
['Make the salvage delivery','Take the replacement fuse to the control desk at the far end of the platform.'],
['Clear the defence machines','Hold J or left click to fire. Use Q to pull drones together, R to block, F up close. Dodge red circles with C.'],
['Stop the siege walker','Stand beside a blue capacitor. Dodge the mortar when its red circle stops moving. The explosion will expose the walker’s core.'],
['Reach the emergency tram','Board the tram on the right to reach the orbital elevator.']
],
[
['Follow Orion to the broken span','Approach the violet edge. Q folds space to the next island. The dash is guided.'],
['Cross the disappearing bridge','Dash from each violet marker to reach the sun wheel. The second platform falls away after you land.'],
['Rebuild the temple causeway','Operate the sun and moon controls. Both causeway sections must point towards the temple. Watch the bridge turn as you work.'],
['Climb the waterfall steps','Cross the repaired bridge and climb the ledges with Space. Follow the water flowing up.'],
['Trick the guardian into breaking the seals','Stand inside a gold seal. When the beam locks red, dodge away. Break both seals.'],
['Take down the temple guardian','The core opens after each slam. Dodge its shockwave and attack. Q dashes towards the guardian, F strikes with your blades.'],
['Enter the inner chamber','Go through the opened gate. Approach the floating violet Axiom and press E.']
],
[
['Scan the sealed office','Activate Q. Inspect the door panel, the scientist and the security recorder with E. Your casebook keeps every finding.'],
['Reconstruct the last minutes','Activate the amber timeline console beside the window. Review both events and compare their times.'],
['Search the false wall','Replay the final trace with Q. Follow the scientist to the loose wall panel on the right.'],
['Intercept the courier drone','Cross the rooftops. Use Q near a moving sentry to freeze it. Reach the courier at the end of the elevated walkway.'],
['Recover the stolen page','Disable the sentries, then get near the courier. Use Q to stop it and press E while it is frozen.'],
['Read the final page','At home, walk to the desk and open the notebook.']
]
];
const openings=[
[['Orbital elevator 07','“Cassian! Forty-three people are still on the upper deck!”'],['Cassian','“Then I’d better start climbing.”']],
[['Orion','“Nine million years and those stones are still moving. We’re looking for a map, Zev. Try to leave the temple standing.”'],['Zevran','“Every ancient temple I’ve entered has tried to kill me. At this point, I consider it a traditional welcome.”']],
[['Dispatch','“One entrance. Locked from the inside. No weapon. The victim was studying the planets that went missing.”'],['Elara','“Seal the roof. And leave the clocks alone.”']]
];
const endingsText=[
[['Earth  /  After the evacuation','“You saw it vanish. You were looking right at it.”\nThe pilot turns to Cassian. “What’s Elarion?”'],['Unknown signal','A salvage radio, silent for six years, picks up his sister’s voice.'],['Cassian’s sister','“Cassian, please listen to me. We didn’t die. And whatever you do, don’t let them bring us back.”']],
[['Temple archive','The violet Axiom of Space rises into Zevran’s hands. A voice fills the chamber.\n“Identity confirmed. Welcome home, First Son.”'],['Orion','“That face. Zev, that’s you.”'],['Zevran','“How old is it?”'],['Orion','“I just checked twice. Nine million years.”']],
[['The last entry','“At exactly 11:47 PM, someone will knock on your door. Do not open it.”'],['11:46 PM','Elara holds the page up to the window. Even the way the writer corrects a seven is unmistakable. It’s her handwriting.'],['11:47 PM','[Three knocks at the door.]'],['First Light  /  End of chapter 03','Somewhere above the clouds, a temple remembers a man who has never been there. On Earth, a brother remembers a world no one else can name. Elara turns the page.']]
];
const act=i=>Math.floor(i/6);

objectives.push([
 ['Follow the expedition beacons','Swim with WASD. Space rises, Z dives. Press Q near each amber beacon to hear the expedition log. Hold Shift for a burst of speed.'],
 ['Reach the submerged lock','Pass beneath the leviathan. Use R if it gets close. Swim to the circular hatch and press E.'],
 ['Balance the flood chambers','Approach the brass console. Pour water between the three chambers until the two large tanks each hold four units. H suggests a transfer.'],
 ['Cross the rising causeway','Follow the lit plinths. Hold W and Space together to jump each gap. The tether catches you if you fall.'],
 ['Align the celestial instrument','At the far pedestal, rotate each orbit until its star meets the matching hollow circle. H will point out the next turn.'],
 ['Identify the twelve chambers','Stand between the pairs of amber pods. Press Q at each pair to compare both genetic signatures.'],
 ['Read the prediction','Approach the globe beyond the final pair of chambers and press E to compare dates.']
],[
 ['Locate the missing transmission','Fly toward the orange distress recorder. W and S control thrust, A and D steer, Space climbs, Z descends. Q guides you along a safe path.'],
 ['Draw the fighters away','Fly to the transport’s distress marker. Press Q there to trace a decoy route, then follow the blue gates away from the civilians.'],
 ['Protect the civilian transport','Hold J or left click to fire. Move toward a fighter to lock on. Q widens your firing arc. Dodge the red tracking beams with C or shield with R.'],
 ['Thread the asteroid field','Steer through each ring. Press Q for guided steering and R for shields. You can shoot smaller rocks with J.'],
 ['Dock at the relay station','Fly to the blue docking ring. Press E to leave the ship.'],
 ['Cross the unpowered station','Float to the two amber tether points and reconnect them with E. Space rises and Z descends. Q plots a safe flight path. R blocks the arcs.'],
 ['Investigate the fracture','Use the last tether to reach the observation window. Approach the fracture and press E.']
]);
openings.push([
 ['Nerath  /  1,860 metres below the surface','Orion turns the dial on a battered brass receiver. A three-note whistle comes back through the water.'],
 ['Orion','“When I was little, that was how Grandpa called me home for dinner.”'],
 ['Zevran','“How long has he been down there?”'],
 ['Orion','“Twenty years. The battery in this thing lasted six months.”']
],[
 ['Elarion orbit  /  Last known coordinates','Where a planet should be, a handful of abandoned ships turn slowly around nothing.'],
 ['Nyra','“I used to fly this approach at night. You could see the stadium lights from here.”'],
 ['Cassian','“My sister’s transmission came from these coordinates. Wait. There’s another voice.”'],
 ['Emergency channel','“Any ship near the relay, we have civilians aboard. Our engines have just—”']
]);
endingsText.push([
 ['Architect archive  /  Cycle 8,416','Orion scrolls back. Eight thousand four hundred and fifteen earlier versions of the universe. A date beneath each one.'],
 ['Zevran','“That mark beside Earth. What does it mean?”'],
 ['Orion','“I thought it was a crack in the glass.”'],
 ['The prediction','The wall lights up. Oceans boil off the image of Earth. The crust splits along a glowing seam. Orion checks the instrument against his watch.'],
 ['Orion','“Seventeen days, Zev. That’s all we’ve got.”']
],[
 ['Observation deck  /  Relay Nine','A line of light opens along the broken glass. Under it, a floodlit stadium. Traffic on the bridge. A match is coming to an end.'],
 ['Nyra','“There. My dad always leaves five minutes early to beat the traffic.”'],
 ['Cassian','“Nyra, look past the bridge.”'],
 ['Elarion','The fracture widens. One city becomes a thousand. Oceans, ice caps, the curve of a whole world. On the radio, the crowd erupts.'],
 ['Nyra','“They’re alive.”'],
 ['Beyond the planet','The stadium falls into shadow. Something vast is moving behind Elarion.']
]);

objectives.push([
 ['Get past vault security','Borrow a uniform at the blue locker on the left or hold Z through the gold vent on the right. Down the centre, use Q to pass unseen, or hold J to fight. Use E at the vault.'],
 ['Open the vault','Go to the circular vault door and press E. Set each pin as the needle enters its gold arc. H makes the needle easier to catch.'],
 ['Steal the Axiom locator','The locator is floating above the pedestal. Take it with E.'],
 ['Escape on the maglev','Press W to start. Riven runs automatically. Use A and D to dodge the portals, Space to jump barriers and Z to duck. Q slips through a hazard.'],
 ['Outrun the collapsing towers','Press W to run. Avoid the glowing spear portals. Jump the gaps with Space and slide beneath the beams with Z. Use Q to phase through danger.'],
 ['Make the call','Walk to the violet transmitter at the end of the roof. Open the private channel with E.']
],[
 ['Trace the attack on Earth','Walk to the amber recorder on the platform. Use Q to read the signal that turned the machines against civilians.'],
 ['Take control of a sentry','Stand at the cyan transfer pad near the edge. Use Q to transfer your mind to the sentry across the chasm.'],
 ['Break through the firewall','Pilot the sentry forward. Hold J to fire. R shields your hull. Destroy both sentries and examine the relay with E.'],
 ['Rebuild the signal path','Press E near the relay. Rotate the tiles to carry the cyan signal from the left edge to the amber port on the right. H suggests a turn.'],
 ['Follow your lost memories','Walk to each fragment of light. Q restores the memory and builds another section of bridge. Look for a silver shard along the way.'],
 ['Defeat the corrupted copies','Hold J or left click to fire and F to strike up close. Q turns the room’s defence array against the copies. Press R before a hit to reflect damage.'],
 ['Silence the original copy','Use Q to interrupt the copy’s shield. Attack its open core with J and dodge the red targeting circles with C. R blocks incoming fire.'],
 ['Open your first command','Approach the golden monolith beyond the arena. Press E to read your original directive.']
]);
openings.push([
 ['Veyra   /   The Meridian vault','Riven counts the gaps in the patrol. Three seconds between sweeps. Two if he stops to breathe.'],
 ['Zevran','“Tell me you know what we’re stealing.”'],
 ['Riven','“One little brass compass. Only this one points to the other Axioms.”'],
 ['Zevran','“And if the guards stop you?”'],
 ['Riven','“I’ll tell them I work here.”']
],[
 ['Act II   /   Earth Defence Network','Atlas replays a street recording. A defence machine raises its weapon. A girl in a yellow raincoat waves at it.'],
 ['Cassian','“I pulled her out of the wreckage. She kept asking why it didn’t recognise her.”'],
 ['Atlas-9','“It recognised her. Someone changed its orders.”'],
 ['Cassian','“Can you find out who?”'],
 ['Atlas-9','“I can follow the command. Stay on the line.”']
]);
endingsText.push([
 ['Service roof   /   Private channel','Riven waits until the others have crossed the bridge. He slips a second transmitter from his sleeve.'],
 ['Unknown woman','“Have they begun collecting the Axioms?”'],
 ['Riven','He glances back at Zevran, who is holding the door for him. “Yes. Exactly as you predicted.”'],
 ['Seraphyne','“Good. Now go. Your friends are waiting.”'],
 ['End of Act I','The violet image goes dark. Riven practises a smile in the blank glass before he turns around.']
],[
 ['Atlas-9   /   Original command file','A single line appears beneath a date that predates human civilisation.'],
 ['Primary directive','RETURN THE TWELVE TO THE CREATOR.'],
 ['Cassian','“Atlas? Who else is on this channel?”'],
 ['Atlas-9','“No one. I disconnected it.”'],
 ['A voice inside his head','“You have taken longer than usual.”']
]);

// Release 4 · The Axioms of Time and Matter
objectives.push([
 ['Escape the thirty-second loop','Stand on the gold plate to the left and press Q. After the rewind, stand on the blue plate on the right. Your echo repeats your walk and holds the first plate. Press E when both plates light up.'],
 ['Reverse the broken bridge','Go to the amber ring at the edge of the chasm. Press Q to rewind the bridge to the day it was built.'],
 ['Cross the collapsing spans','Hold W to cross. R slows both the pendulums and the ageing bridge. Use Q at the middle platform to restore the second span. If a span fades, Q restores it again.'],
 ['Synchronise the cell clocks','Use the console beneath the clocks. Set each hand to twelve by stepping the clocks forwards or backwards. H shows the next move.'],
 ['Find the source of the recording','Follow the path down the cell block. Press E near the blue projector.'],
 ['Recover the Axiom of Time','Approach the suspended crystal and use Q to reverse its containment field.'],
 ['Approach the last cell','A prisoner is moving behind the glass. Inspect the window with E.']
],[
 ['Forge a siege cannon','Run up to the glowing wreckage. Use Q to rebuild it into a siege cannon.'],
 ['Breach the barricade','Face the wall and hold J or left click. The gold plates mark the seams. Q forges a heavy shell.'],
 ['Knock out the assault vehicles','Hold J to fire at the nearest vehicle. Use Q for a heavy shell. Move out of red impact zones with C or use R to shield yourself.'],
 ['Inspect the damaged gun','Walk to the smoking cannon on the road. Use E to compare its shutdown pattern with your original design.'],
 ['Take the launch battery','Walk to the gun above the launch corridor. Press E to take control.'],
 ['Defend the evacuation lanes','Switch lanes with A and D. Hold J to fire at the closest vehicle in that lane. Q hits all three lanes. Stop the vehicles before they reach the transports.'],
 ['Rebuild the launch corridor','Reach the two gold scrap piles on opposite sides of the runway. Use Q at each one to rebuild the launch rails. R shields you from hammer strikes.'],
 ['Launch the last transport','Use the amber console by the shuttle. Press E to give the evacuation order.']
]);
openings.push([
 ['Kryos   /   Cell block zero','A key falls from a hook. It hits the floor. Thirty seconds later it falls again. The first key is gone.'],
 ['Zevran','“You’ve been staring at that door for ten minutes.”'],
 ['Lyra','“You’ve said that twenty times. The door needs two people on this side.”'],
 ['Zevran','“I’m on the other side.”'],
 ['Lyra','“I know. I’ll have to go twice.”']
],[
 ['Solkar   /   Launch district','The first shell cuts through the defence grid. The second lands exactly where the evacuees were standing a minute ago.'],
 ['Launch control','“Kade, the east road is blocked. We have three transports full of people and nowhere to launch them.”'],
 ['Darius','“What’s left of the foundry?”'],
 ['Launch control','“Scrap.”'],
 ['Darius','“Good. I can work with scrap.”']
]);
endingsText.push([
 ['Kryos   /   The last cell','An elderly prisoner steps into the light. There is a small crescent scar across her thumb. Lyra looks down at her own hand.'],
 ['Lyra','“I got this when I was eight. Dad let me fix the kitchen clock.”'],
 ['The prisoner','“He kept the little screw you dropped. In his coat pocket.”'],
 ['Lyra, many years from now','“You must let him collect all five.”'],
 ['Kryos','Lyra reaches for the controls. The glass clears. The cell is empty.']
],[
 ['Solkar   /   Upper atmosphere','The last transport clears the smoke. Below it, Malgrath walks out of the ruined tower with the Axiom of Matter in his hand.'],
 ['Darius','“Control, count them again.”'],
 ['Launch control','“Every seat accounted for, Kade. We got them out.”'],
 ['The Citadel of Zero','Malgrath kneels and offers the crystal. Vaelith barely looks at it. He raises one finger.'],
 ['Beyond the window','A million pieces of wreckage turn in unison. A warship assembles itself around a single burning engine. Its running lights come on.'],
 ['Vaelith','“One recovered. Four are already in motion.”']
]);

// Release 5 · Tharion / The Hollow
objectives.push([
 ['Ask the Keepers for aid','Walk up the central path to the Keeper in white. Press E to speak for your people.'],
 ['Break the guardian’s shield','When the gold ring closes, press R to catch the strike. Press Q to send it back. Do this twice. H gives you a longer parry window.'],
 ['Light the sanctuary gate','Walk to the two bronze mirrors. Tap E to rotate each beam until it touches the crystal over the gate. Lit mirrors lock into place.'],
 ['Defeat the First Spear','Press R on gold to parry, or C on red to evade. Return stored energy with Q. Hold F or J to strike while the armour is open. H extends the timing window.'],
 ['Read the original scriptures','Approach the archive and press E. Put the bronze tablets in order so the stars on each edge match. H points to the next pair.'],
 ['Witness the first Tharion','Walk between the two pools of golden light. Press E in each one to play the next part of the recording.'],
 ['Find the source of the silence','Go forward through the silent court. Meet Zevran at the white line and press E.'],
 ['Unleash the Sun Lance','Approach Vaelith and press Q to commit all of Soren’s stored plasma to one strike.']
],[
 ['Restore emergency power','Follow the amber floor lights to the breaker at the end of the dark ward. Press E.'],
 ['Stabilise the three patients','Move close to each amber bed and hold Q until it turns green. Press R to push the shadow away and shield yourself.'],
 ['Trace the shared dream','Use E at the wall monitor. Rotate the curved links until a single signal connects the two green endpoints.'],
 ['Connect to the ward','Find the neural chair behind the monitor. Press E to follow the shared signal.'],
 ['Cross the fractured boulevard','Move towards the arch. When the violet flash is about to hit, press R to shield yourself or stand inside a green circle.'],
 ['Guide the survivors to safety','Lead the family down the street. Hold Q beside each broken span to grow a living bridge. Press R to repel the shadow. Reach the far arch.'],
 ['Follow the three taps','Follow the glowing footsteps to the child in the yellow coat. Press E to kneel beside her.'],
 ['Answer her signal','She taps three times. Tap Q twice to give the reply you taught her. Then press E to take her hand.']
]);
openings.push([
 ['Tharion   /   The pilgrims’ stair','Soren removes the cloth from his spear. Every soldier on this moon has carried one like it since the day they learned to walk.'],
 ['Zevran','“I thought you said they’d come if you asked.”'],
 ['Soren','“They came when our village burned. I was six. I remember the sound of a thousand spear butts on the road.”'],
 ['Zevran','“And this time?”'],
 ['Soren','“This time I’m asking them to march against their god.”']
],[
 ['Orbital hospital   /   Night shift','The station has missed six check-ins. The docking arm still extends as Mira approaches. A sign asks visitors to keep their voices down.'],
 ['Mira','“No staff. No alarms. Someone’s left a cup of tea by the window.”'],
 ['Atlas-9','“I have a pulse from every bed. The patients are asleep.”'],
 ['Mira','“Then who keeps knocking?”'],
 ['Ward intercom','Three soft taps. A pause. Three more. Mira reaches for the rail and almost taps back.']
]);
endingsText.push([
 ['Tharion   /   The weight of a god','Vaelith catches the spearhead between two fingers. He turns it a little, examining the line where blade meets shaft.'],
 ['Vaelith','“I taught your ancestors how to forge this.”'],
 ['Soren','He lets go. Soren falls to his knees. Below him the roots of the sanctuary tear free of the mountain. The entire temple rises.'],
 ['Zevran','“Soren. He isn’t looking at you.”'],
 ['Vaelith','“How many times must I lose you before you understand?”']
],[
 ['The Hollow   /   The last street','The little girl threads her fingers through Mira’s. Three years ago, Mira signed her daughter’s death certificate.'],
 ['Mira','“I kept hearing you in my sleep.”'],
 ['Her daughter','“I was trying every night. You only answered when I did the taps.”'],
 ['Her daughter','“Mum, there’s somebody here who knows all of you.”'],
 ['The Hollow','Twelve people step into the light. The woman at the front has a silver braid, Mira’s eyes and the same tiny scar on her palm.'],
 ['Mira','“That’s us. All twelve of us. How long have we been here?”']
]);

// Release 6 · The two expeditions meet. The Inheritance Protocol begins.
objectives.push([
 ['Separate the two teams','Run to the blue circle between Cassian and Zevran. Press Q to raise a wall of ice.'],
 ['Defend the landing platform','Use Q to freeze an orange shield. Hold J to shatter a blue shield and burn through the exposed drone. Aim follows the nearest target. R blocks incoming fire.'],
 ['Open the escape route','At each blue edge, press Q to freeze the waterfall into a bridge. Walk across, then hold J near the debris to melt a path for the evacuees.'],
 ['Hold the atmosphere','Keep the white needle in the green band. Hold Q to cool, J to heat. Three transports must clear the sky. H reduces the wind.'],
 ['Find the open channel','Reach Riven beside the purple receiver and press E to open his transmission.'],
 ['Shelter the last families','Move into the three marked circles. Press Q to raise an ice shelter at each one. Use R to screen yourself from the orbital strikes.'],
 ['Board the last skiff','Approach the amber ramp and press E. Kaia can still feel one more person on the landing deck.'],
 ['Fly through the collapse','Steer with A and D, climb with W and dive with S. Follow the blue rings and avoid the rocks. R shields the skiff. H slows the flight.']
],[
 ['Identify the reactor','Run up to the damaged war beast. Press E at its glowing chest to compare the reactor with the one you built on Solkar.'],
 ['Clear the landing zone','Hold J to fire at the nearest attacker. Q forges a heavy round. R blocks damage. Dodge red charge lanes with C or step sideways.'],
 ['Secure a path back','Step on each blue launch pad and press Space to leap to the moving fragment. Use E to secure a return cable at each landing.'],
 ['Protect the return cable','Hold J to fight the rear guard. Q fires a heavy shell. Use R when a beast charges. Keep the landing clear for your team.'],
 ['Break the chest plate','Wait for Malgrath to lift his hammer. Move out of the red zone or use R. Hold J or fire Q when the chest plate glows gold.'],
 ['Shatter the first shoulder plate','Move to the blue pad on the left. Use Space to ride the gravity surge. Fire with J or Q from the high fragment while you can see the gold plate.'],
 ['Shatter the last shoulder plate','Follow the marker to the blue pad on the right. Use Space to leap. Fire J or Q from above. R protects against hammer waves.'],
 ['Reach Malgrath on foot','Your armour is gone. Run towards the exposed reactor. Jump over the red waves with Space, or dodge through them with C. Press E at his chest.'],
 ['Override the safety system','Press Space or tap Lock when the moving white needle is in the gold arc. Close all three contacts by hand. H slows the needle.']
]);
openings.push([
 ['Aetheris   /   The east landing','Two ships touch down on the same strip of marble. Kaia knows the first by the dent in its prow. She has never seen the other.'],
 ['Cassian','“Every time one of those crystals moves, a world goes missing. Put them on the ground.”'],
 ['Zevran','“You crossed half the galaxy to take them. At least have the decency to say so.”'],
 ['Kaia','“Both of you, stop. Look at the waterfalls.”'],
 ['Aetheris','The water is rising. Cassian reaches for his gauntlet. Zevran draws both blades.']
],[
 ['Fragments of Aetheris   /   The wreck field','There is no horizon left. Darius watches an old bell tower tumble past the window, its bell swinging in perfect silence.'],
 ['Launch control','“We can see your beacon, Kade. We can’t see a way to get you back.”'],
 ['Darius','“I’ll lay a cable. Pull it tight when you feel two tugs.”'],
 ['Kaia','“Darius. That thing moving in the wreckage. Is that him?”'],
 ['Darius','“It’s one of his beasts. And I know what’s keeping it alive.”']
]);
endingsText.push([
 ['Aetheris   /   The last sky','The ocean flashes to steam. Two islands collide where a school stood that morning. Through the canopy Zevran watches his home fold in on itself.'],
 ['Atlas-9','“The missing people are in the Hollow. I have most of their signals.”'],
 ['Kaia','For the first time in her life, she opens her palm and feels no wind.'],
 ['The survivors','Vaelith steps down among them. He takes off his helmet. Zevran remembers a pair of hands fastening a little silver buckle under his chin.'],
 ['Zevran','“I remember you.”'],
 ['Vaelith','“Come home, my son.”']
],[
 ['The battlefield','Malgrath falls. For a few seconds every voice on the channel is cheering. Darius feels two sharp tugs on the cable.'],
 ['Darius','“Pull me in.”'],
 ['Kaia','“Wait. Look at his armour.”'],
 ['The Inheritance Protocol','The body dissolves into three streams of crimson light. One finds Vaelith. The others cross the dark to Seraphyne and Varkon.'],
 ['Atlas-9','“All three signatures just grew stronger. His power went to them.”'],
 ['Vaelith   /   Projection','“You have accomplished in eleven minutes what I intended to do tomorrow. Thank you.”']
]);

// Release 7 • Elara and Zevran
objectives.push([
 ['Reconstruct the delivery','Move to the book on the desk. Press Q to bring up the trace of the person who left it.'],
 ['Examine the three traces','Walk to each amber circle and press E. The desk, post tube and lamp preserve different parts of the delivery.'],
 ['Identify the sender','Press E at the central desk. Choose two exhibits that establish who sent the notebook and when it travelled. H shows a deduction.'],
 ['Cross the signal gantry','Follow the walkway to the receiver at the far end. Q freezes the sweeping beams for a few seconds. Use R to shield yourself, or run through after they pass.'],
 ['Trace the victories','Use E at the receiver. Place the three signals in order of transmission, earliest first. Their paths meet at an abandoned observatory.'],
 ['Invite the Architect','Reach the receiver beside the brass telescope and press E to open a private channel.'],
 ['Test his prediction','Use E at the orrery. Align all three stars with the gold meridian above the dial. Turn the rings by clicking their controls or pressing 1, 2 and 3.'],
 ['Change one thing','Vaelith expects a shot. Approach the table. Look for something you can do with the pistol other than firing it.'],
 ['Read the creation record','Approach the Engine projection. Hold Q until the clock reaches the first moment of this universe.']
],[
 ['Wake the first gate','Approach the engraved threshold and press E. Architect stone responds to Zevran’s touch.'],
 ['Follow the floating road','Reach the violet pads. Press Q to leap across each gap. While airborne, steer towards the glowing shard with A or D for a perfect landing.'],
 ['Fight the gate wardens','Q folds the distance to a warden and breaks its shield. Hold J or F for twin blade strikes at close range. R blocks a blow and C dodges.'],
 ['Run the broken walls','On each violet mark press Space to start a wall run. When the gold hook glows, press Q to pull yourself across. H extends the window.'],
 ['Restore the sanctuary','Use E on the console. Reverse the gravity of the suspended stones until all five are raised. Each switch also flips the neighbouring stones.'],
 ['Defeat the last sentinel','Q opens the shell. Move close and hold J or F to strike. R blocks the slam. When gravity reverses, use Q again while airborne to dive through the guard.'],
 ['Remember the first world','Press E at each of the three memory pools. Watch how the first Zevran reached the Engine.'],
 ['Answer your father','Go to Vaelith at the far side of the sanctuary. Press E to hear his offer, then Q to close the vision of Aetheris.'],
 ['Enter the chamber of voices','Approach the central recording. Press E to hear a previous answer. Keep walking to the final gold mark and press E to open the entire archive.']
]);
openings.push([
 ['Veyra   /   Six minutes to the meeting','Elara finds a page in her own handwriting. Rain has blurred the last line. The ink is still wet.'],
 ['Elara','“I’ve been holding this book for an hour. When did I write that?”'],
 ['Cassian','“What does it say?”'],
 ['Elara','“Bring the pistol. Leave it loaded.”'],
 ['Veyra   /   Evidence room','She locks the door and asks the room to show her the last person who stood at her desk.']
],[
 ['The Architect ruins   /   Beyond the last chart','Zevran follows a man he remembers as his father across the remains of a civilisation he has never seen.'],
 ['Kaia','“If you lose the signal, give me two flashes with the blades. I’ll find you.”'],
 ['Zevran','“If I do it three times, bring something to eat.”'],
 ['Kaia','“Zev. You don’t have to go in alone.”'],
 ['Zevran','“He used to carry me through this gate. I want to find out why I remember that.”']
]);
endingsText.push([
 ['Continuum Engine   /   Creation record','Elara checks the clock against a pulsar. Then a second. Both give the same answer.'],
 ['Elara','“The first light in this universe switched on twenty-three years ago.”'],
 ['Cassian','“You’re twenty-nine.”'],
 ['Elara','“I remember my sixth birthday. My father made me a paper telescope. I still have it.”'],
 ['The record','Billions of years of geology, starlight and remembered lives were present on the first day. The telescope was already creased.'],
 ['Elara','“I need to know what happened to the woman who sent me this book.”']
],[
 ['The recordings','One Zevran is old enough to have silver in his beard. Another wears the uniform of a city that never existed here.'],
 ['Zevran   /   Recording 01','“I want them back. I won’t let you choose their lives for them.”'],
 ['Zevran   /   Recording 11,999','“I want them back. I won’t let you choose their lives for them.”'],
 ['The sanctuary','Thousands of voices finish the same sentence. His father can recite every pause.'],
 ['Kaia','“Zev? I saw two flashes.”'],
 ['Zevran','“I know. Come and get me.”']
]);

// The cost of winning • Eidolon and the garrison
faces.push('eidolon.webp','garrison.webp');
ids.push(6,7);
objectives.push([
 ['Slip through the memory watch','Walk up to the first red sweep. Tap Q to vanish, then run straight ahead through both curtains. E opens the gate.'],
 ['Pick the sanctuary lock','Walk to the lock and press E. Set each brass pin on the green line. H shows the next move.'],
 ['Leave the fortune behind','Engraving on the vault • Leave exactly six coins. Use E at the left and right plinths to return two and four. Then open the door.'],
 ['Find the one who won’t bow','Walk among the guests and use Q. The crowd bows when the veil falls. Look for a gold halo, then speak to its owner with E.'],
 ['Take your place at the table','Walk up to the empty chair and press E. Look for the people who used to sit beside you.'],
 ['Find the real Seraphyne','Q reveals her shadow. Move left or right into the gold lane and fire with J. C dodges a blade. H lengthens the veil.'],
 ['Break the mirror guard','She changes places after every hit. Use Q and shoot from her gold lane. Avoid glowing pink lanes or dodge with C. H slows the blades.'],
 ['Break the last lock','At the table, press E. Unpick the illusion from right to left. Each pin also lifts its neighbour on the left.'],
 ['Follow the voice','Walk through the last images of your crew. At the far end, press E to answer the stranger.']
],[
 ['Match the three formations','Move onto each blue circle in turn. Watch the soldiers to either side. They take every step you do.'],
 ['Lift a soldier’s visor','Move to the soldier facing you and press E to remove his helmet.'],
 ['Seal the cuts in the causeway','Jump over the low red beams with Space. Move to the left breach, then the right. Press Q near each to seal it with plasma.'],
 ['Turn the battery on itself','Wait for the gold ring. Tap R to catch the shot, then Q to throw it back. Repeat twice. H gives you more time.'],
 ['Walk through Varkon’s victory','Approach the command dais. Use E to play back the last transmission from his world.'],
 ['Duel the Eternal Hunter','When the ring turns gold press R, then Q to return plasma. On red press C, then F to lunge. H widens both windows.'],
 ['Defeat his adaptive armour','R on gold, C on red. Alternate Q and F after a successful defence. The same move twice feeds his armour. H enables longer openings.'],
 ['Stay your spear','Press F to close the distance. Hold the spear back with R when the memory of Solkar returns. There is no time limit.'],
 ['Open the observation shutters','Follow the centre strip to the observation rail and press E to release the shutters.']
]);
openings.push([
 ['Eidolon   /   The memory sanctuary','Riven gets there first. Three doors stand in the water. Behind the last one, someone is setting a table.'],
 ['Cassian','“I’ve got your signal. Give me five minutes.”'],
 ['Riven','“If I ask you to leave me here, come and get me anyway.”'],
 ['Cassian','“All right.”'],
 ['Riven','“You’re supposed to ask why.”'],
 ['Cassian','“I can ask you on the way home.”']
],[
 ['Between dimensions   /   Military station','A distress call leads Soren to a garrison outside the mapped universe. The signal carries his personal seal.'],
 ['Soren','“The first lesson on Tharion is how to stand still. My brother lasted half a minute.”'],
 ['Zevran','“And you?”'],
 ['Soren','“Until the bell. I was unbearable.”'],
 ['The muster deck','A single bell sounds. The entire company turns to face him.']
]);
endingsText.push([
 ['The sanctuary   /   Four Axioms','Seraphyne leaves with Memory. Vaelith now holds four of the five. On the floor, Riven finds a scrap of paper covered in names.'],
 ['Cassian','“I told you I’d come.”'],
 ['Riven','“Hands where I can see them.”'],
 ['Cassian','“Easy. Look at me.”'],
 ['The doorway','Cassian opens his hand. Riven raises the gun with both of his. The first name on the paper means nothing to him.'],
 ['Riven','“Who are you?”']
],[
 ['Observation deck','Soren stands at the glass. The stars on either side of the wound are sliding apart.'],
 ['Zevran','“How far does it go?”'],
 ['Soren','“I can see Tharion through it.”'],
 ['Zevran','“That’s twelve thousand light years from you.”'],
 ['Soren','“I can see the bells.”'],
 ['Elara   /   All channels','“The Great Collapse has already begun.”']
]);

// The fall of the heroes • The last possibility
faces.push('zerohour.webp','bottle.webp');
ids.push(0,5);
objectives.push([
 ['Lift the wreckage','Look for the amber rings in front of the two carriages. Press Q by each one to lift it with the gauntlet.'],
 ['Cover the evacuation','Hold R and walk forward with W to escort the family down the avenue. Return to the group if you get separated.'],
 ['Hold the harbour','Hold J to fire at the nearest drone. Q pulls attackers into punching range. F strikes. Press R to reflect incoming fire. H strengthens the shield.'],
 ['Protect the launchers','Use A and D to aim at the highlighted air lane. Hold J to shoot down six incoming ships. H slows the approach.'],
 ['Rally Earth’s defenders','Follow the centre stripe. Use E at the launch console to give the order.'],
 ['Charge the kinetic gauntlets','Walk into each of the three blue impact rings and hold R to absorb the suspended blast. When all three are charged, get close to Vaelith and press Q.'],
 ['Shield the coordinates','Move to the uplink. Hold R inside the circle to resist Vaelith while Atlas tries to erase the coordinates.'],
 ['Bring the injured to Nyra','Find three downed teammates. Press E beside each to send them up on Nyra’s tether.'],
 ['Reach the Phoenix','Follow the road. Use Q at each blockade and avoid the red impact circles. R deflects blasts while you run. H lengthens the shield.'],
 ['Look back at Earth','Walk to the rear observation port and use E. Listen for the signal from the damaged receiver.']
],[
 ['Reopen the experiment','Approach the broken clock and press E. Rotate the conduits until the blue pulse reaches the far side. H identifies a useful turn.'],
 ['Rewind the crossing','Walk up to each break in the bridge and hold Q to pull the pieces back into place. Wait for a solid surface before moving on.'],
 ['Outrun the pendulums','Press R to slow the swings. H extends slow time to 8 seconds. Move past each crystal as it swings clear. Cross the blue line and press E to enter.'],
 ['Synchronise the three clocks','Wait for the highlighted hand to reach the gold mark at the top. Press Q to lock that clock. R slows time and H widens the target.'],
 ['Bridge the two realities','Press Q on each white island to switch realities. Cross on the left, then in the centre, then on the right.'],
 ['Find the source of the signal','Meet Cassian on the left side of the settlement. Press E to connect the receiver on his wrist.'],
 ['Return the knock','Near the glass, use Q to tap three times. Wait for two taps in reply. Press E to bring down the barrier.'],
 ['Tune in to Elarion','Press E at Nyra’s radio. Adjust the three signal bands to match the gold waveform. Use H for the next change.'],
 ['Ask the woman from Kryos','Follow the path to your older self. Press E to see how the five Axioms are connected. Rotate the conduits and connect the line.'],
 ['Anchor the crowd','Reach the three groups and hold Q in each circle. Then approach the clock at the far end and press E.']
]);
openings.push([
 ['Earth   /   Harbour district','The same voice comes over every emergency frequency. It asks for the coordinates of the last Axiom.'],
 ['Vaelith','“You have a minute to decide who will answer.”'],
 ['Cassian','“Atlas. How long would it take to move everyone off this block?”'],
 ['Atlas-9','“Forty-seven seconds. Provided someone moves that train.”'],
 ['Cassian   /   Planetary defence','“This is Vale. I’m taking command. All twelve of us are on the ground. Give me the harbour.”']
],[
 ['The Phoenix   /   Emergency lighting','Lyra takes a little brass screw from her coat. The last time she used it, she was trying to bring her father home.'],
 ['Cassian','“What happened the first time you turned it?”'],
 ['Lyra','“I heard Dad in the kitchen. Then I heard a whole city.”'],
 ['Cassian','“Can you get us there?”'],
 ['Lyra','“For a little while. And Cass? If you see her, say the important thing first.”']
]);
endingsText.push([
 ['The Phoenix   /   Aft observation port','The last blue point goes out. Nyra leaves the ship facing the place where Earth ought to be.'],
 ['Atlas-9','“I have the coordinates of every lifeboat. I don’t know where to send them.”'],
 ['Cassian','“Keep calling them. Someone should answer.”'],
 ['The receiver','A thin voice breaks through. For the first time in six years, Cassian hears his sister breathe between words.'],
 ['His sister','“Cassian. You have thirty-six hours before The Hollow fails.”']
],[
 ['The Hollow   /   The last possibility','A man in the crowd folds a paper boat for his grandson. The boy reaches for it. The boat falls to the ground.'],
 ['Lyra','“I had him. I held that second still.”'],
 ['The older Lyra','“You did. It was the second after it that we lost.”'],
 ['Lyra   /   Open channel','“Orion, find the original plans. There has to be another way to run the Engine.”'],
 ['Time remaining','35:59:59']
]);

// Act IV • The last possibility
faces.push('orinth.webp','phoenix.webp');
ids.push(11,3);
objectives.push([
 ['Find the expedition camp','Follow the brass inlay to the tent. Use E at the lantern to play the last field recording.'],
 ['Answer the dinner call','Use Q to hear the pillars. Repeat the three pulses with E at the matching pillars. Count the gold bars on each one. The order is two, one, three.'],
 ['Walk on the ceiling','Hold W to move along the gallery. In a gold band press Q to fall to the other surface. The bright seams show where the next section starts.'],
 ['Open the survey seal','Press E at the bronze sundial. Set the three dials to match the clues from the tent. H gives you the next number.'],
 ['Cross the excavation','Walk through the moving walls of light when their gap lines up with you. R interrupts the beams for a few seconds. H extends the interruption.'],
 ['Read the last three cycles','Use E to read the three projections in order. Each comes from a different reconstruction of the same world.'],
 ['Reconnect twelve minds','Approach the great wheel and press E. Each switch inverts three neighbouring groups. Light all twelve sockets. H suggests the next move.'],
 ['Climb the inverted vault','Hold W. Use Q to cross the gold seams. R shuts down the red barriers. Reach the socket on the far side and press E.'],
 ['Resonate with the vault','Follow the marker to each of three stone wells and hold Q inside the ring until it lights. The vault opens when all three are singing.'],
 ['Recover Probability','Walk to the floating gold Axiom and press E to take it.']
],[
 ['Assemble the fleet','Walk to the chart table and press E. Assign one squadron to each role using the captains’ reports. H gives a placement.'],
 ['Chart the wormholes','Steer with WASD or the stick. Fly through five rings. Hold Q for stellar navigation to guide you into the current ring. Missed gates come around again.'],
 ['Defend the transports','Hold J to fire at the nearest marked fighter. Match its position with WASD or hold Q to track it. R covers you and the transports when the sights turn red.'],
 ['Break the blockade','Line up on each gold target with WASD or hold Q. Use E to send the bombers against its shield. Hold J to destroy the exposed core. R deflects return fire.'],
 ['Find the lost courier','Hold Q to follow the distress signal or fly to the blue beacon. Use E in range to tow the courier into formation.'],
 ['Run the fortress guns','Steer through five safe openings in the barrage. Hold Q to read the route and R to brace for impact.'],
 ['Skim the blue giant','Keep the Phoenix inside the moving blue circle to charge its gravity wake. WASD steers. Hold Q to follow the current. R protects you from the fortress.'],
 ['Slingshot around the red giant','Follow the gold current until both stars pull on the fortress. Hold Q to track it. Use R against cannon fire. When the wake is full, press E to release it.'],
 ['Lead the fleet to the Citadel','Fly through three approach rings. Hold Q to line up. When the fleet is in position press E to open the channel.']
]);
openings.push([
 ['Orinth   /   Under the broken crust','The beam of a little carbide lamp sweeps the rock. Every eleven seconds it comes round again.'],
 ['Orion West','“Zev, I know that lamp. He used to hang it outside my room when the lights went out.”'],
 ['Zevran','“It’s been twenty years. Who’s turning the handle?”'],
 ['Orion','“Hang on. Listen to the pause.”'],
 ['The expedition frequency','Three short whistles, a cough, then a man laughing at his own mistake. Orion laughs with him.']
],[
 ['The Phoenix   /   Open channel','Nyra counts the ships that answer her call. Twenty-seven. A day ago there were nine hundred.'],
 ['A civilian pilot','“We can give you engines, Commander. Our guns are on a freight train somewhere on Earth.”'],
 ['Nyra Solen','“Did you ever fly night freight over Elarion?”'],
 ['The pilot','“West stand approach. Watch for the floodlights.”'],
 ['Nyra','“Then you know the way. Take the children down the middle. I’ll move the lights.”']
]);
endingsText.push([
 ['Orinth   /   The empty cradle','The last gold reflection slides off Orion’s hand. In the sudden quiet, the brass whistle taps against his chest.'],
 ['Cassian','“Orion. Did he get it?”'],
 ['Orion','“Yes. But I’ve got the plans, Cass. Remember those empty seats under the ocean?”'],
 ['Cassian','“How many of us do you need?”'],
 ['Orion','“All twelve. And we have to let him turn it on.”']
],[
 ['The Citadel of Zero','Five colours meet at the centre of the machine. Across a thousand skies, the last second of the day refuses to end.'],
 ['Vaelith','“For the first time since existence began, tomorrow is safe.”'],
 ['The passage','His fingers close. Twenty-seven ships vanish. The light of their engines travels on without them.'],
 ['Somewhere on Earth','Mira wakes to the smell of burning toast. Her daughter stands on a chair by the stove, wearing two different socks.'],
 ['Her daughter','“Mum, why are you crying?”']
]);

// Act IV • The promise breaks
faces.push('mend.webp','mutiny.webp');
ids.push(8,9);
objectives.push([
 ['Answer the knock','Walk to the little girl at the kitchen table. Tap Q three separate times, then wait for two taps in reply. Press E to hold her hand.'],
 ['Find the repeating moment','Use Q to send a pulse through the room. Look for the object with a second, violet outline. Use E beside it to find out what is repeating. H keeps the outline visible.'],
 ['Wake the two pilots','Reach each pilot and hold Q to grow a living shield until they wake. A shield also stops the falling glass. Follow the gold marker.'],
 ['Cross the sleeping city','Hold Q to see the solid paths. Change lanes on the wide platforms. The safe crossings go left, right, then centre. Press E at the last door.'],
 ['Help Riven remember','Approach Riven and press E. Match each familiar voice to the gesture that went with it. Each detail you need is in the recording. H reveals the next one.'],
 ['Free the sleepers','Seraphyne has tied three people to her blades. Stand beside each sleeper and hold Q until the thread breaks. Your living shield can absorb the blades.'],
 ['Turn back the mirror blades','Stay near the centre. Watch the travelling blade. Tap R when the ring flashes green to reflect it. Hold Q to protect yourself between attempts. H widens the timing window.'],
 ['Read the bargain','Inspect the memory glass with E. Look for the choice the original child makes and compare it with the copy. H points to the decisive evidence.'],
 ['Keep Seraphyne alive','Hold Q and walk with Seraphyne towards the gold circle. Stay close to protect her while she cuts her link. If you move too far ahead, return to her.'],
 ['Take the Citadel map','Meet Seraphyne on the terrace. Press E beside her to take the map and hear who occupied the last seat.']
],[
 ['Enter the Citadel network','Walk to the blue uplink and press Q to send your mind into the Citadel. A memory shard is on the right of the causeway.'],
 ['Ride the sentry network','Use A and D or the on-screen Left and Right buttons to select the green drone. Press Q to transfer. Hold R to blind a red scanner. Each row is a new connection.'],
 ['Separate the defence lines','Go to the switchboard and press E. Trace the numbered feeds to the red guns. Disconnect only those feeds. The teal escape routes must stay lit.'],
 ['Fight the override','Your arms are targeting your friends. Hold R to resist the directive until the team can get clear. If the command wins, try again from this checkpoint.'],
 ['Protect the memories','Move between the three memory cores. Hold J to fire at the nearest red intruder. Hold R to shield the nearby core. Keep at least one memory alive through three waves. H strengthens your fire.'],
 ['Purge the commands','Use E at the memory console. Delete the three orders. Keep the entries that describe something Atlas remembers. H highlights a safe change.'],
 ['Make your own choice','Approach Riven. Hold Q to rebuild your connection, then press E to take his hand.'],
 ['Break the hunter’s armour','Alternate J for pulse fire, Q for a drone strike and F for a lunge. Varkon adapts to the last two successful attacks. Wait for the weapon to recharge. C dodges incoming attacks. H shows a usable move.'],
 ['Trap Varkon in a loop','Stand in the marked circle until Varkon locks onto it. When the circle turns red, move away or press C. His spear powers the anchor. Repeat at all three anchors.'],
 ['Cut the Inheritance link','Stand by the trapped hunter and hold Q to cut the transfer. Then reach the prediction console and press E.']
]);
openings.push([
 ['Earth   /   A kitchen at sunrise','There is a little crescent of butter on the end of her daughter’s nose. Mira reaches across the table to wipe it off.'],
 ['Her daughter','“You did that already, Mum.”'],
 ['Mira','“Did I?”'],
 ['Her daughter','“Eight times. The toast burns. You wipe my nose. Then you start crying.”'],
 ['Behind the kitchen wall','A voice crackles through the plaster. “Phoenix to all wings. Please, somebody answer.”']
],[
 ['Citadel of Zero   /   Service entrance','The lock opens before Atlas touches it. In the corridor beyond, a row of guns follows his friends.'],
 ['Riven','“How long have you known the way in?”'],
 ['Atlas-9','“Since before I met you. There is a command in me. I do not know what happens when it runs.”'],
 ['Riven','“Leave the channel open this time.”'],
 ['Atlas-9','“You read my private log?”'],
 ['Riven','“I’m a thief, Atlas. You put a lock on it.”']
]);
endingsText.push([
 ['The last dream','Seraphyne gives Mira a map. Without the threads holding it up, her silver hair falls over her eyes.'],
 ['Seraphyne','“There were originally thirteen people capable of controlling the Engine together.”'],
 ['Mira','“Orion counted twelve seats. Who held the last one?”'],
 ['Seraphyne','“Vaelith himself.”'],
 ['On the Phoenix','Twenty-seven ships answer Nyra at once. Mira waits for the noise to die down. Then, very softly, someone taps twice.']
],[
 ['The prediction system','Atlas runs the calculation again. This time he includes every ship, every remaining second and the exact weight of the tiny bell on Soren’s spear.'],
 ['Probability of success','0.000000%'],
 ['Uncalculated variables','12'],
 ['Riven','“You missed something.”'],
 ['Atlas-9','“I know. I left us out.”']
]);

// Release 12 • the concluding two chapters
faces.push('seed.webp','zero.webp');ids.push(10,3);
const lastAct=[
 // Hero, encounter, objective, hint, opening transmission.
 [3,'flight','Break the orbital shield','Steer with WASD through the gold sights. Hold J to fire. Q steadies your aim.','Nyra  /  All wings, follow the white trail. That’s Earth on our left.'],
 [4,'forge','Dismantle the planetary guns','Approach each turret. Hold Q to turn falling metal into a shell, then fire with J. C dodges a red impact.','Darius  /  Guns built to kill cities. Let’s put the metal to better use.'],
 [7,'parry','Turn the guardians’ spears','Wait for a green ring. Tap R to catch each spear, then Q to send it back.','Soren  /  Brothers. Look past the armour. Those are our faces.'],
 [0,'gravity','Matter  /  Pull down the walls','Approach each barrier. Hold Q to lift it and release Q to hurl it at Vaelith. C dodges.','Vaelith  /  I have all five Axioms. What could you possibly bring me?'],
 [2,'rift','Space  /  Follow the fracture','Move into the gold circle on each island. Tap Q to fold space, then F beside Vaelith.','Zevran  /  His doors open both ways. Orion, mark the seams.'],
 [10,'lock','Time and memory  /  Break the replay','Stand in each memory. Press R to pin it with your field kit. Press J before the hand completes a turn.','Kaia  /  He’s putting me back on my dying world. I remember what I did there.'],
 [0,'duel','Probability  /  Draw first blood','Alternate a J strike, a Q gravity burst and an F uppercut. Vary the last two moves. C steps out of a red circle.','Vaelith  /  I remember every move you have ever made.'],
 [0,'reflect','I  /  Turn the barrage','Move onto each pad. Catch the incoming round with R on green. Send it through Darius’s cannon with Q.','Darius  /  Give me a shell in midair and I’ll give you a way out.'],
 [1,'logic','II  /  Find the invariant','Use E at the console. Count connections on both sides of the change. Atlas can eliminate a false match with H.','Atlas-9  /  My rules keep changing. Find something that survives the change.'],
 [2,'ruin','III  /  Cross the first temple','Hold R to hear Orion’s resonance. Enter the matching gold seal, then Q to cross. F secures the last arch.','Orion  /  My grandfather drew this place. The floor was in better shape.'],
 [3,'star','IV  /  Fly without instruments','Use WASD to line up with the rings in the star. Q lets Kaia guide your flight with a cable.','Kaia  /  The instruments are ash. I can still see out the window. A little left.'],
 [5,'minute','V  /  Escape the minute','Reach the three clocks before sixty seconds pass. Q winds each back. R lets Soren pin your progress against a reset.','Soren  /  You said that before. Sixty seconds ago, exactly.'],
 [8,'truth','VI  /  Find the living memories','Follow the two voices. Press E to compare the echoes with what really happened.','Riven  /  The copies know our names. Make them tell us something that hurts.'],
 [0,'earth','Earth  /  Hold up the skyline','Run to each collapsed building. Lift the beam with Q and release it towards the attackers. Darius covers you.','Darius  /  That’s your old street, Cassian. Get under the beams!'],
 [2,'isles','Aetheris  /  Pursue Vaelith','Use Q on the gold rings to chase Vaelith through the falling islands. F reaches for the last ledge.','Zevran  /  He’s bringing the star down with us.'],
 [5,'kryos','Kryos  /  Turn back the prison','Reach each time cell. Wait for the green ring, press R to stop the pulse and Q to reverse it.','Lyra  /  That click. Dad filed a tooth off the kitchen clock. That’s the real second.'],
 [3,'sea','Nerath  /  Restart the tides','Line up with each submerged mechanism using WASD. Hold E so Orion can wake it. Q steadies your ship.','Orion  /  Four machines below the still water. Take me past each one.'],
 [8,'eidolon','Eidolon  /  Bring them through','Stand beside the lost. Hold Q to shield each one while Riven cuts the threads.','Mira  /  I know I couldn’t save you then. Let me stay this time.'],
 [7,'creation','Creation  /  Expose the five Axioms','Follow the changing hero and key prompts. Use your ability on green. Press H for longer openings.',''],
 [1,'choice','Inspect the two futures','Use E to read both outcomes. Step away from the two terminals and look behind the throne for the scratched seat.','Vaelith  /  Now you understand.'],
 [11,'chairs','Restore the missing design','E opens the old inscription. Match each operation to the person who can perform it.','Elara  /  This wasn’t a throne room. It was a council chamber.'],
 [2,'chair','Offer him the thirteenth seat','Walk to your father and press E.','Cassian  /  Twelve of us. Thirteen seats.'],
 [6,'restore','Restoration  /  Open the vault','Reach each gold station. Follow its prompt to pass control to the next operator.','Riven  /  I stole eleven keys before breakfast once. One more.'],
 [4,'restore','Restoration  /  Distribute power','Work through the three stations. Keep each operator in the circle while using their ability.','Darius  /  Twelve lines. Cut one and the others take the load.'],
 [8,'restore','Restoration  /  Bring them home','Use each station to preserve bodies, memories and the route home.','Mira  /  I can hear my little girl. She’s still knocking.'],
 [10,'restore','Restoration  /  End the cycle','Activate the seed, the surge and the restoration protocol in sequence. Wait for the last operator.','Kaia  /  A seed doesn’t need me to be fire. It just needs a place to grow.'],
 [0,'rain','Earth  /  Answer the receiver','Listen for the rain. Reach the receiver by the railing and press E.',''],
 [0,'camp','Aetheris  /  One last evening','Join the others at the fire. Press E beside Elara to look at her notebook.','Orion  /  It’s a little brown on the outside. And most of the inside.']
];
const lastPrep=[
 ['Freeze the broken causeway','Hold Q at the glowing lip to freeze a bridge. Cross it to energise the first four conduits.'],
 ['Thaw the buried lines','Follow the amber marker. Hold R beside each frozen conduit to melt its casing.'],
 ['Balance the remaining four','Hold Q at blue sockets and R at amber ones. The marker points to the next socket.'],
 ['Trace the source','Follow the signal to the seed. E reveals what is buried under Kaia’s home.'],
 ['Give the seed your fire','Stand before the seed. Hold Q to return the cold, then R to return the flame. This is permanent.'],
 ['A moment with the crew','Talk to anyone with E. All eleven are here. When you’re ready, use E at the gold door.'],
 ['Prepare the expedition','Approach the workbench. E opens the loadout. Choose where to spend your two cells and set a combat tactic.'],
 ['Test the field kit','Use R at each projection to lock it in time, then J to shatter it. Your equipment replaces your powers.'],
 ['Connect the outer seals','Use E at the two outer seals, then step up to the central door.'],
 ['Meet the Last Architect','Walk through the hall and press E to face Vaelith.']
];
objectives.push(lastPrep,lastAct.map(r=>r.slice(2,4)));
openings.push([
 ['Heart of the Citadel','Kaia lays her palms on the first of twelve cold conduits. A spark leaps from the metal into her hand.'],
 ['Atlas-9','“That pulse travelled nine thousand light-years to reach us.”'],
 ['Kaia','“I know where it started. We used to put our ears to the ground and listen.”'],
 ['Darius','“You never told us you could hear your planet.”'],
 ['Kaia','“I thought everybody could.”']
],[
 ['Citadel of Zero','An office tower drifts past Nyra’s cockpit. On the twenty-third floor a man in a blue shirt is watering a plant.'],
 ['Nyra','“That building was gone before I was born.”'],
 ['Atlas-9','“Twelve thousand histories are trying to occupy the same second.”'],
 ['Fleet channel','A hundred voices. Then a thousand. Every ship that made it through the dream has come back.'],
 ['Nyra','“All right. Let’s give that man a tomorrow.”']
]);
endingsText.push([
 ['The Engine','The horizon turns on its side. Kaia grabs the railing. Her bare palm comes away bleeding. For once the wound stays.'],
 ['Riven','“You all right?”'],['Kaia','“Ask me again tomorrow.”']
],[
 ['A tomorrow unwritten','The people preserved in the Hollow came home with their memories intact. Those lost before the refuge opened were still gone. The living could finally mourn them.'],
 ['Elarion','Nyra watches her planet settle back into orbit. A voice from the stands complains that she missed the first half.'],
 ['Nerath','The seas move again. On Kaia’s world, the first weather report in forty years promises rain.'],
 ['The survivors','Seraphyne helps her victims recover their memories. Released from the loop, Varkon surrenders. Malgrath stays buried beneath the ruins.'],
 ['Vaelith','Mortal at last, he submits to the judgement of the worlds he harmed.']
]);
;
'use strict';
const $=id=>document.getElementById(id), screenEl=$('screen'), num=n=>String(n).padStart(2,'0');
const paths={
play:'M6 3L21 12 6 21Z',next:'M9 5L16 12L9 19',back:'M15 5L8 12L15 19',chap:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
archive:'M12 21L5 17V7L12 3L19 7V17Z M12 8a2 2 0 1 0 .01 0M9 16Q12 12 15 16',
controls:'M2 18L4 8Q4 6 7 6H17Q20 6 20 8L22 18Q21 21 17 16H7Q3 21 2 18Z M7 9V13M5 11H9M15 12h.2M17 10h.2',
full:'M3 9V3H9M15 3H21V9 M21 15V21H15 M9 21H3V15',
mark:'M3 13a9 9 0 0 1 17-5 M21 11a9 9 0 0 1-17 5 M1 17L23 7L13 14z'
};
const icon=n=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[n]+'" '+(n==='play'?'style="fill:currentColor"':'')+'/></svg>';
let mode='menu',level=0,step=0,checkpoint=0,session=false,save={level:0,step:0,done:[],fragments:[]},returnTo='',afterStory,loaded,lockValues,activeStage;
const primarySlot='firstlight-save-v1',secondSlot='firstlight-campaign-v1';
let slot=primarySlot,another=false;
const sessionSaves=new Map();
try{
 if(localStorage.getItem('horizon-slot')===secondSlot)slot=secondSlot;
 const other=JSON.parse(localStorage.getItem(slot===primarySlot?secondSlot:primarySlot));
 another=!!(other&&objectives[other.level]?.[other.step]&&other.checkpoints);
 const keep=JSON.parse(localStorage.getItem(slot));if(keep&&objectives[keep.level]?.[keep.step])save=keep}catch{}
save.checkpoints??={};
if(save.active&&save.step>0)save.checkpoints[save.level]=save.step;
const total=objectives.length;
if(!save.active&&!save.done.includes(total-1)){
 const next=save.done.includes(22)?23:save.done.includes(20)?21:save.done.includes(18)?19:save.done.includes(16)?17:save.done.includes(14)?15:save.done.includes(12)?13:save.done.includes(10)?11:save.done.includes(8)?9:save.done.includes(6)?7:save.done.includes(4)?5:save.done.includes(2)?3:0;
 if(next&&!save.done.includes(next)){Object.assign(save,{level:next,step:save.checkpoints[next]||0,active:true});persist()}
}
function persist(){
 const data=JSON.stringify(save);
 sessionSaves.set(slot,data);
 try{localStorage.setItem(slot,data)}catch{}
}
function savePoint(){save.level=level;save.step=step;save.active=true;save.checkpoints[level]=step;persist()}
function skyView(i){
 if(i>=23){
  const rain=i===24&&step===26,camp=i===24&&step===27;
  const fx=rain?'brightness(1.2)':camp?'brightness(.86)':i===23?'hue-rotate(182deg) brightness(.7)':step===15?'hue-rotate(180deg)':step===17?'hue-rotate(266deg)':'brightness(.81)';
  $('sky').style.cssText='display:block;background:'+(rain?'url(centennial.webp) center/cover':i===24&&step===18?'#fdf9e7':'url(horizons12.webp) center '+(camp||i===24&&[9,14,16].includes(step)?100:0)+'% / '+(innerWidth/innerHeight>2.95?'100% auto':'auto 202%'))+';filter:'+fx;
  return
 }
 if(i===21||i===22){
  $('sky').style.cssText='display:block;background-image:url(reverie11.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===21?0:100)+'%;filter:brightness('+(i===22?.76:step===5||step===6?.51:.93)+')';
  return
 }
 if(i===19||i===20){
  $('sky').style.cssText='display:block;background-image:url(faultline.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===19?0:100)+'%;filter:brightness('+(i===19?.81:.74)+')';
  return
 }
 $('sky').style.filter='none';
 if(i===17||i===18){
  if(i===17&&step===9||i===18&&step===0){
   $('sky').style.cssText='display:block;background:url(cosmos.webp) center/cover;filter:brightness(.52) hue-rotate(186deg)';
   return
  }
  $('sky').style.cssText='display:block;background-image:url(lostworlds.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===17?0:100)+'%';
  if(i===17&&step>=5)$('sky').style.filter=step===5?'saturate(.24) brightness(.73)':'brightness(.63)';
  return
 }
 if(i===16&&step<8){
  $('sky').style.cssText='display:block;background:url(cosmos.webp) center bottom/cover;filter:hue-rotate(183deg) brightness(.82)';
  return
 }
 if(i===15||i===16){
  $('sky').style.cssText='display:block;background-image:url(reveries.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===15?0:100)+'%';
  return
 }
 if(i===13||i===14){
  $('sky').style.cssText='display:block;background-image:url(parallax.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===13?0:100)+'%';
  if(i===14&&step===8)$('sky').style.filter='brightness(.21) hue-rotate(80deg)';
  return
 }
 if(i===11||i===12){
  $('sky').style.cssText='display:block;background-image:url(afterworld.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===11?0:100)+'%';return
 }
 if(i===9||i===10){
  $('sky').style.cssText='display:block;background-image:url(refuges.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===9?0:100)+'%';
  if(i===10&&step<4)$('sky').style.filter='brightness(.42) saturate(.55)';
  return
 }
 if(i===7||i===8){
  $('sky').style.cssText='display:block;background-image:url(frontiers.webp);background-size:'+(innerWidth/innerHeight>2?'100% auto':'auto 204%')+';background-position:center '+(i===7?0:100)+'%';return
 }
 if(i===6){$('sky').style.cssText='display:block;background:url(mind.webp) center/cover';return}
 if(i===4){$('sky').style.cssText='display:block;background:url(cosmos.webp) center center/cover';return}
 if(i===0&&step===4){$('sky').style.cssText='display:block;background:url(centennial.webp) center center/cover';return}
 $('sky').style.cssText='display:block;background-image:url(worlds.webp);background-size:'+(innerWidth/innerHeight>1.77?'204% auto':'auto 204%')+';background-position:'+(i===1||i===3?'100%':'0%')+' '+(i>=2?'100%':'0%')}
function bg(i){if(i==null)$('sky').style.display='none';else skyView(i);$('tint').style.opacity=i==null?0:1}
function button(label,call,ico,cls=''){return '<button class="'+cls+'" onclick="'+call+'">'+(ico?icon(ico):'')+label+(cls==='cta'?icon('next'):'')+'</button>'}
function swap(m,contents){if(m!=='play')$('white12').style.opacity=0;mode=m;screenEl.innerHTML=contents;$('game').hidden=!['play','pause','puzzle','dead','guide','notes'].includes(m);$('hud').hidden=m!=='play';$('sparks').hidden=!['menu','scene'].includes(m);if(m!=='play'&&window.gameAPI)gameAPI.stop();musicSeven()}
function switchStory(){
 const other=slot===primarySlot?secondSlot:primarySlot;
 let previous;
 try{previous=JSON.parse(sessionSaves.get(other)||localStorage.getItem(other))}catch{}
 if(previous&&objectives[previous.level]?.[previous.step]&&previous.checkpoints){
  persist();slot=other;save=previous;another=true;
  try{localStorage.setItem('horizon-slot',slot)}catch{}
  menu();return
 }
 persist();slot=other;another=true;
 try{localStorage.setItem('horizon-slot',slot)}catch{}
 save={level:0,step:0,done:[],fragments:[],checkpoints:{},active:true};
 begin(0)
}
function menu(){
 session=false;bg();$('art').style.backgroundImage='';$('art').style.filter='none';
 const started=save.active;
 let choice=started?'Continue':save.done.length?'Replay campaign':'Start campaign';
 let html='<div class="top"><div class="tag">'+icon('mark')+'<span>Story mode &nbsp; / &nbsp; 25 chapters</span></div>'+(document.fullscreenEnabled?'<button title="Toggle fullscreen" aria-label="Toggle fullscreen" onclick="fullscreen()">'+icon('full')+'</button>':'')+'</div>'+
 '<div class="menu"><div class="anim"><h1><span>THE LAST</span><b>HORIZON</b></h1><nav>'+
 button(choice,'begin(save.level,save.step)','play','cta')+(another?button('Switch campaign','switchStory()','back'):started&&(save.level||save.step)?button('Start campaign','switchStory()','play'):'')+button('Chapter select','chaptersPage()','chap')+button('Characters','archive()','archive')+button('Controls','guide()','controls')+(save.done.includes(24)?button('After the credits','contact12()','next'):'')+
 '</nav></div></div><div class="foot"><div class="keyrow"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>↵</kbd> Select</div>'+
 '<div class="track"><div>'+(another?'Campaign '+(slot===primarySlot?'I':'II')+' &nbsp; / &nbsp; ':'')+'<span class="amber">Chapter '+num(save.level+1)+'</span> / '+num(total)+'<strong>'+chapters[save.level][0]+'</strong></div></div></div>';
 swap('menu',html);
}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>{})}
function head(a,b,fn='menu()'){return '<div class="head"><div><small>'+a+'</small><h2>'+b+'</h2></div>'+button('Back',fn,'back','back')+'</div>'}
function archive(i=0){
 const [name,role,bio]=cast[i],[skill,desc,col]=abilities[i];
 swap('archive','<div class="panel">'+head('12 heroes &nbsp; / &nbsp; 4 adversaries','Characters')+'<div class="directory"><div class="list">'+cast.map(([n],j)=>button('<span class="amber">'+num(j+1)+'</span> &nbsp; '+n,'archive('+j+')',null,j===i?'selected':'')).join('')+'</div><section class="bio anim" style="--accent:'+col+'"><small style="color:'+col+'">'+(i<12?'Hero':'Adversary')+' &nbsp; / &nbsp; '+role+'</small><h2>'+name+'</h2><p>'+bio+'</p><h3 style="color:'+col+'">'+skill+'</h3><p>'+desc+'</p>'+(save.done.includes(24)&&i<12?'<small>After restoration</small><p>'+endings[i]+'</p>':'')+'</section></div></div>')
}
function load3d(){
 if(!loaded)loaded=['three.js','world-646273dd87ad.js'].reduce((p,url)=>p.then(()=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=reject;document.head.append(s)})),Promise.resolve());
 return loaded
}
function chaptersPage(){
 bg();session=false;
 const cards=chapters.map(([name,world,h],i)=>{
  const target=save.active&&i===save.level;
  const state=save.checkpoints[i]?'Resume':save.done.includes(i)?'Complete':target?'Current':'';
  return '<button class="card'+(target?' current12':'')+'" style="background-image:url('+faces[i]+');background-size:cover;background-position:center" onclick="chooseChapter('+i+')"><em>'+num(i+1)+(state?' &nbsp; · &nbsp; '+state:'')+'</em><small>'+world+' &nbsp; / &nbsp; '+(i===24?'All twelve heroes':cast[h][0])+'</small><h3>'+name+'</h3></button>'
 }).join('');
 const title='Story mode &nbsp; / &nbsp; '+save.done.length+' of '+total+' completed';
 swap('chapters','<div class="panel campaign"><div class="anim">'+head(title,'Chapters')+'<div class="all12">'+cards+'</div></div><p>Each chapter keeps its own checkpoint in this browser.</p></div>')
}
function chooseChapter(i){
 const k=save.checkpoints[i];
 if(!(k&&objectives[i]?.[k])){begin(i);return}
 dialog('chapterPrompt','<small>Chapter '+num(i+1)+' &nbsp; / &nbsp; Checkpoint '+num(k+1)+'</small><h2>'+chapters[i][0]+'</h2><p>'+objectives[i][k][0]+'</p>'+button('Resume checkpoint','begin('+i+','+k+')','play','cta')+button('Restart chapter','begin('+i+')',null,'secondary')+button('Back','chaptersPage()','back','secondary'))
}
function guide(){
 const keys=[['Move / sprint','W A S D  /  Shift'],['Sneak on the rooftops','Hold Z'],['Rotate camera','Drag mouse'],['Jump or climb','Space'],['Shoot with aim assist','Hold left click  /  J'],['Signature power','Q'],['Shield, parry or stun','R'],['Interact','E'],['Dodge','C'],['Melee / finisher','F'],['Charged special attack','X'],['Objectives / clues','Tab'],['Dive / descend','Hold Z'],['Swim up / ascend','Hold Space'],['Thrusters','Shift'],['Veil / machine link','Q'],['Slide on the maglev','Hold Z'],['Rewind / forge','Q'],['Slow time on Kryos','R'],['Switch gun lanes','A / D'],['Spear parry / return','R / Q'],['Spear combo','Hold F or J'],['Mend / protect','Hold Q / R'],['Kaia · ice / fire','Q / J'],['Ride gravity','Space'],['Lock reactor','Space'],['Freeze the gantry','Q'],['Rift / grapple','Q'],['Wall run','Space'],['Toggle audio · Chapters 14–23','M'],['Aim harbour cannon','A / D'],['Protect evacuees','Hold R'],['Slow the pendulums','R'],['Switch realities','Q'],['Route power / tune signal','1 – 9'],['Lift a lock pin','1 – 5'],['Veil / see the shadow','Q'],['Evade a red strike','C'],['Parry a gold strike','R'],['Twin blades','Hold J or F'],['Flip gravity in a gold band','Q'],['Interrupt barriers','R'],['Steer the Phoenix','W A S D'],['Stellar navigation','Hold Q'],['Order bombers','E'],['Cover the fleet','Hold R'],['Living shield','Hold Q'],['Reflect mirror blades','Tap R'],['Transfer to a drone','A D / Q'],['Atlas · lunge, drone, pulse','F / Q / J'],['Evade the hunter','C'],['Hint','H'],['Advance scene','Enter'],['Pause / back','Esc']];
 swap('guide','<div class="panel">'+head('Keyboard & mouse','Controls',session?'pauseGame()':'menu()')+'<div class="bindings">'+keys.map(([k,v])=>'<div>'+k+'<kbd>'+v+'</kbd></div>').join('')+'</div><p>Each hero has a different power. Land hits to charge your special attack. Story mode saves automatically at each checkpoint. Use the left stick and action buttons on a touchscreen.</p></div>')
}
let cutIndex=0,cutLines,cutNext;
function cut(lines,handler,end=false,heading=''){
 $('sky').style.filter='none';
 if(!end){
  const plate=new Image();plate.src=level>=23?'horizons12.webp':level>=21?'reverie11.webp':level>=19?'faultline.webp':level>=17?'lostworlds.webp':level===16?'cosmos.webp':level===15?'reveries.webp':level>=13?'parallax.webp':level>=11?'afterworld.webp':level>=9?'refuges.webp':level>=7?'frontiers.webp':level===6?'mind.webp':level===4?'cosmos.webp':'worlds.webp'
 }
 cutLines=lines;cutIndex=0;cutNext=handler;
 $('sky').style.cssText='display:block;background-image:url('+(end?(level<3?'epilogues.webp':level<5?'revelations.webp':level<7?'secrets.webp':level<9?'omens.webp':level<11?'witnesses.webp':level<13?'legacy.webp':level<15?'recurrence.webp':level<17?'inheritance.webp':level<19?'thirtysix.webp':level<21?'tomorrow.webp':'unbound.webp'):faces[level])+');background-size:'+(end?(innerWidth/innerHeight>2?'100% auto':level<3?'auto 304%':'auto 204%'):'cover')+';background-position:center '+(end?[0,50,100,0,100,0,100,0,100,0,100,0,100,0,100,0,100,0,100,0,100,0,100][level]:50)+'%';
 if(end&&level>=23)$('sky').style.cssText=level===24?'display:block;background:url(horizons12.webp) center bottom / auto 202%':'display:block;background:url(zero.webp) center/cover';
 $('tint').style.opacity=0;
 swap('scene','<div class="movie">'+button('Menu','menu()','back','back')+'<div class="movieTitle anim"><small>'+chapters[level][1]+' &nbsp; / &nbsp; '+(level===24?'All twelve heroes':cast[ids[level]][0])+'</small><h2>'+(heading||(end?'Chapter '+num(level+1)+' complete':chapters[level][0]))+'</h2></div><div class="caption" id="caps"></div><button id="advance" onclick="advance()"></button></div>');
 drawCaption()
}
function drawCaption(){
 let [n,t]=cutLines[cutIndex];
 $('caps').innerHTML='<div class="anim"><small>'+n+'</small><p>'+t+'</p></div>';
 $('advance').innerHTML=(cutIndex<cutLines.length-1?'Continue':'Proceed')+' '+icon('next')
}
function advance(){if(++cutIndex<cutLines.length)drawCaption();else cutNext()}
function begin(i,k=0){
 session=true;level=i;step=k;checkpoint=k;savePoint();
 if(k){enter();return}
 cut(openings[i],enter);load3d().catch(()=>{loaded=null})
}
async function enter(){
 swap('loading','<div class="overlay"><small>Entering '+chapters[level][1]+'…</small></div>');
 try{await load3d();if(mode!=='loading')return;
 skyView(level);$('tint').style.opacity=0;swap('play','');gameAPI.start()
 }catch(e){console.error(e);loaded=null;swap('error','<div class="overlay"><div class="dialog"><h3>Could not open the 3D scene</h3><p>'+e.message+'</p>'+button('Retry','location.reload()',null,'cta')+button('Menu','menu()',null,'secondary')+'</div></div>')}
}
function finishChapter(){
 if(!save.done.includes(level))save.done.push(level);
 delete save.checkpoints[level];
 save.level=(level+1)%total;save.step=save.checkpoints[save.level]||0;save.active=level<total-1;
 if(level===total-1){
  const pending=Object.keys(save.checkpoints).find(k=>save.checkpoints[k]>0);
  if(pending!==undefined){save.level=+pending;save.step=save.checkpoints[pending];save.active=true}
 }
 persist();
 cut(endingsText[level],()=>{
  if(level<total-1)chooseChapter(level+1);
  else credits12()
 },true)
}
function dialog(m,text){swap(m,'<div class="overlay"><div class="dialog anim">'+text+'</div></div>')}
function resume(){swap('play','');gameAPI.resume()}
function restart(){step=checkpoint;enter()}
function pauseGame(){
 dialog('pause','<small>Chapter '+num(level+1)+' &nbsp; / &nbsp; Paused</small><h2>'+chapters[level][0]+'</h2><p>'+objectives[level][step][0]+'</p>'+button('Resume','resume()','play','cta')+button('Restart checkpoint','restart()',null,'secondary')+(level>=13?button(mutedSeven?'Audio off · Enable':'Audio on · Mute','toggleSeven()',null,'secondary'):'')+button('Controls','guide()',null,'secondary')+button('Main menu','menu()',null,'secondary'))
}
function defeated(){dialog('dead','<small>Signal lost</small><h2>Try again</h2><p>'+objectives[level][step][1]+'</p>'+button('Restart checkpoint','restart()',null,'cta')+button('Main menu','menu()',null,'secondary'))}
const evidence=['The only door opened at 23:42. The lock sealed behind the scientist.','His medical implant recorded a fatal wound at 23:39.','Both clocks share the same pulse. Neither log has been edited.'];
const memories=['A child’s recording • “Mum says the sky has always looked like that. I drew a planet there yesterday.”','Orion’s rubbing • Thirteen figures hold a circle. Twelve have been scratched out.','A torn receipt • The notebook was delivered the day before its paper was made.'];
memories.push('A brass whistle • Scratched into the mouthpiece in a child’s handwriting, “For Grandpa. So you can always find me.”','A ticket stub • Elarion United, West Stand, seats 17 and 18. A note on the back says “I’ll wait until the final whistle this time.”');
memories.push('A child’s portrait • A little boy in a purple hood sits between two adults. Someone has folded the picture so often the faces are nearly gone.','A yellow raincoat • The girl has painted a little number nine on her sleeve. In the next frame she holds an umbrella over the defence machine.');
memories.push('A coat pocket • A little brass screw is wrapped in a receipt for a clock repair. The name on the receipt is Lyra Thorne. Age eight.', 'A foundry sketch • Darius has drawn the first version of his cannon. In the margin he wrote, “For clearing rock after a cave-in.”');
memories.push('A bronze token • On one face is the Keeper’s oath. On the other, a childish drawing of two boys sharing a spear.', 'A star sticker • The back reads “Three taps means I’m here. Two means I know.”');
memories.push('A pressed leaf • A note in Kaia’s hand reads “You asked what the colour green looked like before the sky changed.”', 'A foundry badge • A young Darius stands beside a rescue drill. The words stamped into the brass are “Bring everyone back.”');
memories.push('A paper telescope • The little brass pin holding it together came from her father’s good coat. He spent the whole party holding it shut.', 'A scratched buckle • Two tiny stars are carved into the silver. There is room for a third.');
memories.push('A recipe card • One spoon of sugar. A second line in a younger hand reads “Two if Dad’s watching.”','A small bell • Inside the lip, someone has scratched a tally of the seconds two brothers stood still. One score stops at thirty.');
memories.push('A harbour pass • The man in the photo has written a number on the back. Forty-three. The number of passengers Cassian went back for at the orbital elevator.', 'A kitchen clock • Lyra’s father filed down one tooth on the hour wheel. Every day at six it made a small click that meant he was home.');
memories.push('A brass handle • The crank on the lamp is wrapped in blue thread. One loop for each day Orion spent on his first dig. There are four.', 'A paper boarding pass • Seat 18, West Stand. In the corner, her father has drawn the flight path home in case Nyra forgets.');
memories.push('A drawing in crayon • Two coats on one hook. On the back, a little girl has written “Mum came home while I was still awake.”','A luggage tag • The entry for destination is blank. In the space marked passenger, a child has carefully written “Atlas, window seat”.');
memories.push('A wool glove • The tag is signed by Darius. “Now I know what to get you for your birthday.”','A photograph • Thirteen people sitting in a circle. Nobody is at the head of the table.');
function notes(){
 dialog('notes','<small>'+cast[level===24?lastAct[step][0]:ids[level]][0]+' &nbsp; / &nbsp; Field journal</small><h2>'+objectives[level][step][0]+'</h2><p>'+objectives[level][step][1]+'</p>'+(level===2?gameAPI.clues().map(i=>'<p>'+evidence[i]+'</p>').join(''):'')+'<small>Recovered memories</small><p>'+(save.fragments.map(i=>memories[i]).join('\n\n')||'Look for a silver shard off the main path.')+'</p>'+button('Return','resume()',null,'cta'))
}
let findings=new Set;
function timeline(){
 dialog('puzzle','<small>Temporal reconstruction &nbsp; / &nbsp; Veyra</small><h2>One sealed room</h2><p>Scrub through the recording. Pin the moment of injury and the moment the door opens.</p><div class="trace"><i id="ghost"></i><b></b><span>LAB</span></div><input aria-label="Recording time" type="range" min="37" max="44" value="37" id="scrub" oninput="replay()"><div id="moment"></div><div class="tabs">'+button('Pin injury','pin(39)')+button('Pin entry','pin(42)')+'</div><div id="feedback"></div><div id="proof"></div>'+button('Hint','reveal()',null,'secondary')+button('Back','resume()',null,'back'));replay()
}
function reveal(){$('feedback').textContent='The implant logged the injury at 23:39. The door opened at 23:42.'}
function replay(){
 const t=+$('scrub').value;$('ghost').style.left=((t-37)*11+4)+'%';$('ghost').style.background=t>=39?'#ff8a63':'#7bf5ff';
 $('moment').innerHTML='<small>23:'+t+'</small> &nbsp; '+({39:'Implant detects a fatal wound',42:'The laboratory door opens',43:'The door seals',44:'The scientist collapses'}[t]|| (t<42?'Outside the laboratory':'Inside the laboratory'))
}
function pin(t){
 if(+$('scrub').value!==t){$('feedback').textContent='That frame does not match the log. Check the time.';return}
 findings.add(t);$('feedback').textContent=[...findings].sort().map(a=>a===39?'23:39 injury':'23:42 entry').join('   /   ');
 if(findings.size===2)$('proof').innerHTML='<h3>What does the record prove?</h3>'+button('The injury came before entry','solveCase()',null,'answer')+button('Someone altered the clock','wrong()',null,'answer')
}
function wrong(){$('feedback').textContent='Both clocks shared the same pulse. Compare the times again.'}
function solveCase(){resume();gameAPI.solved()}
$('pauseButton').onclick=pauseGame;
addEventListener('keydown',e=>{
 if(e.repeat)return;
 if(level>=13&&e.code==='KeyM'&&session){toggleSeven();return}
 if(mode==='puzzle'&&level>=23){
  if(e.code==='KeyH'){e.preventDefault();hint12();return}
  if(/^Digit[1-4]$/.test(e.code)){e.preventDefault();pick12(+e.code.slice(-1)-1);return}
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();apply12();return}
  if(e.code!=='Escape')return
 }else if(mode==='puzzle'&&level>=21){
  if(e.code==='KeyH'){e.preventDefault();hint11();return}
  if(/^Digit[1-6]$/.test(e.code)){e.preventDefault();pick11(+e.code.slice(-1)-1);return}
  if(e.code==='Enter'){e.preventDefault();commit11();return}
  if(e.code!=='Escape')return
 }else if(mode==='puzzle'&&level>=19){
  if(e.code==='KeyH'){e.preventDefault();hint10();return}
  if(/^Digit[1-4]$/.test(e.code)){e.preventDefault();change10(+e.code.slice(-1)-1);return}
  if(e.code==='Enter'){e.preventDefault();submit10();return}
  if(e.code!=='Escape')return
 }else if(mode==='puzzle'&&level===18){
  if(e.code==='KeyH'){e.preventDefault();hint9();return}
  if(/^Digit[1-9]$/.test(e.code)){e.preventDefault();rotate9(+e.code.slice(-1)-1);return}
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();submit9();return}
 }else if(mode==='puzzle'&&level===15){
  if(e.code==='KeyH'){e.preventDefault();pickHint8();return}
  if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();lift8(+e.code.slice(-1)-1);return}
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();turn8();return}
 }else if(mode==='puzzle'&&level>=13){
  if(e.code==='KeyH'){e.preventDefault();hintSeven();return}
  if(/^Digit[1-5]$/.test(e.code)){e.preventDefault();chooseSeven(Number(e.code.slice(-1))-1);return}
  if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();submitSeven();return}
 }
 if(mode==='puzzle'&&level<15&&level>=9&&e.code==='KeyH'){e.preventDefault();fifthHint();return}
 if(mode==='puzzle'&&level>=7&&e.code==='KeyH'){e.preventDefault();fourHint();return}
 if(mode==='puzzle'&&(level===5||level===6)){
  if(e.code==='KeyH'){e.preventDefault();assistDevice();return}
  if(level===5&&['Space','KeyE'].includes(e.code)){e.preventDefault();latch();return}
 }
 if(e.code==='KeyH'&&mode==='puzzle')level===3?mechanismHint():reveal();
 if(e.code==='Tab'&&['play','notes'].includes(mode)){e.preventDefault();mode==='play'?notes():resume();return}
 if(e.code==='Escape'){
  if(mode==='play')pauseGame();else if(mode==='chapterPrompt')chaptersPage();else if(['pause','puzzle','notes'].includes(mode))resume();else if(mode==='guide'&&session)pauseGame();else if(mode!=='dead')menu();return
 }
 if(mode==='scene'&&['Enter','Space'].includes(e.code)){e.preventDefault();advance();return}
 if(mode==='menu'&&['ArrowUp','ArrowDown'].includes(e.code)){
 const items=[...document.querySelectorAll('nav button')];let i=items.indexOf(document.activeElement);items[i<0?0:(i+(e.code==='ArrowUp'?-1:1)+items.length)%items.length].focus();e.preventDefault()}
 if(e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){const el=document.querySelector('.cta');if(el){e.preventDefault();el.click()}}
});
$('sparks').innerHTML=Array.from({length:75},()=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*130+'%;animation-delay:-'+Math.random()*15+'s;animation-duration:'+(Math.random()*13+6)+'s"></i>').join('');
menu()
if(location.hash==='#chapters')chaptersPage();
addEventListener('hashchange',()=>{if(location.hash==='#chapters'&&mode==='menu')chaptersPage()});

// The lock and the orrery retain their state if the player closes the panel.
const tankSize=[8,5,3],tankNames=['A','B','C'],orbitNames=['Inner','Middle','Outer'],stars=[10,3,7];
let device;
function pour(tanks,i,j){
 const next=tanks.slice(),amount=Math.min(next[i],tankSize[j]-next[j]);
 next[i]-=amount;next[j]+=amount;return next
}
const balanced=t=>t[0]===4&&t[1]===4;
function nextPour(tanks){
 const queue=[[tanks,null]],seen=new Set;
 for(const [t,first] of queue){
  if(balanced(t))return first;
  if(seen.has(t.join()))continue;seen.add(t.join());
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   if(i!==j&&t[i]&&t[j]<tankSize[j])queue.push([pour(t,i,j),first||[i,j]])
  }
 }
}
function mechanism(state){
 device=state;const lock=step===2;
 dialog('puzzle','<small>Architect machinery &nbsp; / &nbsp; Nerath</small><h2>'+(lock?'Flood chambers':'Celestial alignment')+'</h2><p>'+(lock?'Leave four units in A and four in B. Select a source, then a destination. Water flows until a tank fills or empties.':'Rotate each star onto the hollow circle in its orbit. Each turn moves one hour around the dial.')+'</p><div id="device"></div><div id="advice" role="status"></div><div class="tools" id="tools"></div>');
 drawDevice()
}
function drawDevice(){
 const {tanks,from,dials}=device,lock=step===2;
 let ready=lock?balanced(tanks):stars.every((v,i)=>v===dials[i]);
 if(lock){
  $('device').innerHTML='<div class="tanks">'+tanks.map((n,i)=>'<button aria-label="Tank '+tankNames[i]+' holding '+n+' of '+tankSize[i]+'" class="'+(from===i?'selected':'')+'" onclick="transfer('+i+')"><div style="height:'+tankSize[i]*12.5+'%"><i style="height:'+n/tankSize[i]*100+'%"></i>'+(i<2?'<b style="bottom:'+400/tankSize[i]+'%"></b>':'')+'</div><span>'+tankNames[i]+' &nbsp; '+n+' / '+tankSize[i]+'</span></button>').join('')+'</div>'
 }else{
  const polar=(r,h)=>[110+Math.sin(h*Math.PI/6)*r,110-Math.cos(h*Math.PI/6)*r];
  let drawing='<svg class="orrery" viewBox="0 0 220 220"><circle cx="110" cy="110" r="8" fill="#ffbe58" stroke="none"/>';
  for(let j=0;j<12;j++){
   let [x,y]=polar(105,j);drawing+='<circle cx="'+x+'" cy="'+y+'" r="1" stroke="#779ba6"/>'
  }
  let controls='';
  dials.forEach((h,i)=>{
   let r=36+i*29,[x,y]=polar(r,h),[a,b]=polar(r,stars[i]),c=h===stars[i]?'#75ffd2':['#ffbd68','#99c8ff','#e8a0ee'][i];
   drawing+='<g stroke="'+c+'"><circle cx="110" cy="110" r="'+r+'" opacity=".35"/><circle cx="'+a+'" cy="'+b+'" r="9"/><path d="M110 110L'+x+' '+y+'" opacity=".4"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+c+'"/></g>';
   controls+='<div style="color:'+c+'"><button aria-label="'+orbitNames[i]+' left" onclick="rotateStar('+i+',-1)">‹</button><span>'+orbitNames[i]+'<br>'+(h===stars[i]?'Aligned':(h||12)+' → '+(stars[i]||12))+'</span><button aria-label="'+orbitNames[i]+' right" onclick="rotateStar('+i+',1)">›</button></div>'
  });
  $('device').innerHTML='<div class="orbits">'+drawing+'</svg><div>'+controls+'</div></div>'
 }
 $('advice').textContent=ready?(lock?'Pressure equalised. The causeway can rise.':'All three orbits match. The archive is responding.'):lock?(from===null?'Select a tank to pour from.':'Pour from '+tankNames[from]+' into another tank.'):'Star position → target hour';
 $('tools').innerHTML=ready?button(lock?'Raise causeway':'Open archive','commitDevice()','play','cta'):button('Hint  ·  H','mechanismHint()')+button('Reset','resetDevice()')+button('Back','resume()','back')
}
function transfer(i){
 let {tanks,from}=device;if(balanced(tanks))return;
 if(from===null){if(!tanks[i]){$('advice').textContent='That chamber is empty.';return}device.from=i}
 else{device.tanks=pour(tanks,from,i);device.from=null}
 drawDevice()
}
function rotateStar(i,n){device.dials[i]=(device.dials[i]+n+12)%12;drawDevice()}
function resetDevice(){Object.assign(device,{tanks:[8,0,0],from:null,dials:[1,11,4]});drawDevice()}
function mechanismHint(){
 const {tanks,dials}=device;
 if(step===2){
  const next=nextPour(tanks);if(!next)return;
  device.from=null;drawDevice();$('advice').textContent='Pour from '+tankNames[next[0]]+' into '+tankNames[next[1]]+'.'
 }else{
  let i=stars.findIndex((v,j)=>v!==dials[j]);if(i===-1)return;
  let n=(stars[i]-dials[i]+12)%12;
  $('advice').textContent=orbitNames[i]+' orbit    ·    '+(n>6?'Left × '+(12-n):'Right × '+n)
 }
}
function commitDevice(){resume();gameAPI.commit()}

// Meridian's three pins share a dial. Each pin stays set after a miss.
let vaultLock,lockFrame,gridState;
function vaultPanel(lock){
 vaultLock=lock;
 dialog('puzzle','<small>Meridian &nbsp; / &nbsp; Vault 12</small><h2>Set the tumblers</h2><p>Set each pin when the needle enters the gold band. Use E, Space or the button below.</p><div class="dialWrap"><div class="dial" id="dial"><div id="needle"></div><b id="pins"></b></div></div><div id="advice" role="status"></div><div class="tools">'+button('Hint · H','assistDevice()')+button('Set pin','latch()',null,'latch')+button('Back','resume()','back')+'</div>');
 lock.last=performance.now();lock.pass=false;lock.message='';cancelAnimationFrame(lockFrame);moveNeedle(lock.last)
}
function moveNeedle(now){
 if(mode!=='puzzle'||level!==5)return;
 const l=vaultLock,limit=l.easy?47:29;
 l.angle=(l.angle+Math.min(.06,(now-l.last)/1000)*(l.easy?43:90+l.pins*24))%360;
 l.last=now;const target=[72,242,155][l.pins];
 l.pass=Math.abs(l.angle-target)<=limit;
 $('dial').style.background='conic-gradient(from '+(target-limit)+'deg,#ffbc6e 0 '+2*limit+'deg,#355069 '+(2*limit+1)+'deg 360deg)';
 $('needle').style.transform='rotate('+l.angle+'deg)';
 $('pins').textContent=l.pins+' / 3';
 $('advice').textContent=l.pass?'Set pin now':l.message||(l.easy?'Assist active · Wide window':'Wait for the gold band');
 $('dial').classList.toggle('ready',l.pass);
 lockFrame=requestAnimationFrame(moveNeedle)
}
function latch(){
 if(mode!=='puzzle'||level!==5)return;
 const l=vaultLock;
 if(!l.pass){l.easy=true;l.message='Try again. The dial has slowed.';return}
 l.pass=false;l.pins++;l.message='Pin secured';
 if(l.pins===3){cancelAnimationFrame(lockFrame);resume();gameAPI.unlock()}
}
// The signal travels only through connected elbows. Accept any continuous path.
const relaySolution=[[4,2],[8,0],[9,3],[5,1],[6,3],[2,1],[3,2],[7,0]];
function relayTrace(board){
 const lit=new Set;let i=4,entry=3;
 while(i>=0&&i<12&&!lit.has(i)){
  const a=board[i],b=(a+1)%4;
  if(a!==entry&&b!==entry)break;
  lit.add(i);const out=a===entry?b:a;
  if(i===7&&out===1)return {lit,solved:true};
  if((out===3&&i%4===0)||(out===1&&i%4===3))break;
  i+=[-4,1,4,-1][out];entry=(out+2)%4
 }
 return {lit,solved:false}
}
function relayPanel(board){
 gridState=board;
 dialog('puzzle','<small>Earth defence &nbsp; / &nbsp; Internal relay</small><h2>Restore the link</h2><p>Turn the tiles to connect the cyan input on the left to the gold port on the right.</p><div class="circuit" id="circuit"></div><div id="advice" role="status"></div><div id="ports" class="tools"></div>');
 drawRelay()
}
function turnTile(i){
 gridState[i]=(gridState[i]+1)%4;drawRelay();
 $('circuit').children[i].focus({preventScroll:true})
}
function drawRelay(){
 const {lit,solved}=relayTrace(gridState);
 $('circuit').innerHTML=gridState.map((v,i)=>'<button class="'+(lit.has(i)?'live':'')+'" onclick="turnTile('+i+')" aria-label="Tile '+(i+1)+' '+['up right','right down','down left','left up'][v]+(lit.has(i)?' powered':'')+'"><svg viewBox="0 0 64 64" style="transform:rotate('+v*90+'deg)"><path d="M32 0 V19 Q32 32 45 32 H64"/><circle cx="34" cy="30" r="4"/></svg></button>').join('');
 $('advice').textContent=solved?'Connection restored. Signal origin found.':lit.size+' tiles receiving power';
 $('ports').innerHTML=solved?button('Enter memory','resume();gameAPI.unlock()','play','cta'):button('Hint · H','assistDevice()')+button('Back','resume()','back')
}
function assistDevice(){
 if(level===5){vaultLock.easy=true;vaultLock.message='Assist active · Wide window'}
 else if(level===6&&!relayTrace(gridState).solved){
  const [i,to]=relaySolution.find(([j,v])=>gridState[j]!==v);
  const tile=$('circuit').children[i];tile.classList.toggle('suggest',true);
  $('advice').textContent='Turn the gold tile clockwise × '+((4+to-gridState[i])%4)
 }
}

// Kryos gear pairs and Solkar waveform comparison
let fourthPanel;
const gears=[[1,2,0],[0,2,3],[1,0,3]],pairs=['I + II','II + III','I + III'];
const noon=t=>t.every(x=>!x);
const spin=(times,i,dir)=>times.map((x,j)=>(x+dir*gears[i][j]+12)%12);
function gearAdvice(times){
 const queue=[[times,null]],seen=new Set;
 for(const [values,first] of queue){
  if(noon(values))return first;
  const k=values.join();if(seen.has(k))continue;seen.add(k);
  gears.forEach((_,i)=>{for(const n of [-1,1])queue.push([spin(values,i,n),first||[i,n]])})
 }
}
function openFourth(panel){
 fourthPanel=panel;
 if(level===7){
  dialog('puzzle','<small>Kryos &nbsp; / &nbsp; Master regulator</small><h2>One moment</h2><p>Set all three clocks to twelve. Each gear turns two clocks together. The clocks move by one, two and three hours per turn.</p><div id="hands" class="hands"></div><div class="levers">'+pairs.map((name,i)=>'<div><small>'+name+'</small><div><button aria-label="Gear '+(i+1)+' back" onclick="turnGear('+i+',-1)">↶</button><button aria-label="Gear '+(i+1)+' forward" onclick="turnGear('+i+',1)">↷</button></div></div>').join('')+'</div><div id="advice" role="status"></div><div class="tools" id="gateTools"></div>');
  drawClocks()
 }else{
  dialog('puzzle','<small>Solkar &nbsp; / &nbsp; Foundry records</small><h2>A familiar pulse</h2><p>Match the captured <span class="amber">orange signal</span> to the blue foundry record. Adjust the spacing and the delay until the peaks overlap.</p><div id="traces"></div><div class="tuning">'+['Spacing','Delay'].map((name,i)=>'<label>'+name+'<input type="range" aria-label="'+name+'" min="0" max="8" value="'+panel.trace[i]+'" oninput="tune('+i+',this.value)"><b id="measure'+i+'"></b></label>').join('')+'</div><div id="advice" role="status"></div><div id="gateTools" class="tools"></div>');
  drawTraces()
 }
}
function fourthControls(ready){
 $('gateTools').innerHTML=ready?button(level===7?'Synchronise cells':'Read designer ID','resume();gameAPI.advanceFourth()','play','cta'):button('Hint · H','fourHint()')+button('Reset','resetFourth()')+button('Back','resume()','back')
}
function turnGear(i,d){fourthPanel.hours=spin(fourthPanel.hours,i,d);drawClocks()}
function drawClocks(){
 const hours=fourthPanel.hours;
 $('hands').innerHTML=hours.map((h,i)=>'<div class="'+(h?'':'synced')+'"><small>'+['I','II','III'][i]+' &nbsp; ×'+(i+1)+'</small><div><i style="transform:rotate('+h*30+'deg)"></i></div><b>'+(h||12)+':00</b></div>').join('');
 const n=hours.filter(x=>x===0).length;
 $('advice').textContent=n===3?'All three cells are in sync.':n+' / 3 clocks at twelve';fourthControls(n===3)
}
function resetFourth(){
 fourthPanel.hours=[8,6,9];fourthPanel.trace=[0,7];openFourth(fourthPanel)
}
function fourHint(){
 if(level===7){
  const step=gearAdvice(fourthPanel.hours);if(!step)return;
  $('advice').textContent='Turn '+pairs[step[0]]+(step[1]>0?' forwards ↷':' backwards ↶')+' once.'
 }else{
  const [a,b]=fourthPanel.trace;
  $('advice').textContent=a!==5?'Set spacing to 5.':b!==2?'Set delay to 2.':'Profiles match.'
 }
}
function tune(i,value){fourthPanel.trace[i]=+value;drawTraces()}
function drawTraces(){
 const [a,b]=fourthPanel.trace,ready=a===5&&b===2;
 function plot(rate,delay){
  let path='M0 92';
  for(let j=0;j<5;j++){
   const x=20+delay*6+j*(44+rate*4),h=[31,71,53,85,36][j];
   path+=' L'+(x-11)+' 92 l5 9 6 -'+(h+9)+' 6 '+(h+13)+' 6 -13'
  }
  return path+' L385 92'
 }
 $('traces').innerHTML='<svg viewBox="0 0 385 120" role="img" aria-label="Foundry and captured shutdown patterns"><path d="'+plot(5,2)+'" stroke="#72efff" stroke-width="6" opacity=".73"/><path d="'+plot(a,b)+'" stroke="'+(ready?'#a5ffcb':'#ffab69')+'" stroke-width="2.6"/></svg>';
 txtMeasure(0,a);txtMeasure(1,b);
 $('advice').textContent=ready?'Exact match   ·   Foundry design 04':'Signal match   '+(100-8*Math.abs(a-5)-7*Math.abs(b-2))+'%';
 fourthControls(ready)
}
function txtMeasure(i,n){$('measure'+i).textContent=n}

// Release 5 · the sanctuary tablets and the ward's shared signal
let fifthPanel;
const tablets=['Home','Ash','Hands','Return'], threadPath=[0,1,5,4,8,9,10,6,2,3,7,11];
function fifthInitial(){
 return {tiles:[2,0,3,1],picked:-1,turns:[0,1,3,0,1,0,1,1,2,1,0,2]}
}
function fifthOpen(panel){
 fifthPanel=panel;
 const title=level===9?'The first record':'One dream';
 const desc=level===9?'Select two tablets to swap them. Match the stars along touching edges. Leave the two plain edges on the outside.':'Tap a link to turn it clockwise. Lead the signal from the green dot at the top left through all twelve links to the ring at the bottom right.';
 dialog('puzzle','<small>'+(level===9?'Tharion   /   First archive':'Ward 12   /   Neural link')+'</small><h2>'+title+'</h2><p>'+desc+'</p><div id="weave" class="'+(level===9?'tablets':'threads')+'"></div><div role="status" id="advice"></div><div id="gateTools" class="tools"></div>');
 fifthDraw()
}
function threadEnds(i){
 const j=threadPath.indexOf(i),a=j?threadPath[j-1]-i:-1,b=j<11?threadPath[j+1]-i:1;
 return [a,b].map(d=>([-4,1,4,-1].indexOf(d)+fifthPanel.turns[i])%4)
}
function litPath(){
 const lit=new Set;
 let i=0,from=3;
 while(i>=0&&i<12&&!lit.has(i)){
  const ends=threadEnds(i);
  if(!ends.includes(from))break;
  lit.add(i);
  const to=ends[ends.indexOf(from)^1];
  if((to===1&&i%4===3)||(to===3&&i%4===0)){
   if(i===11&&to===1&&lit.size===12)lit.add(12);
   break
  }
  from=(to+2)%4;i+=[-4,1,4,-1][to]
 }
 return lit
}
function fifthReady(){return level===9?fifthPanel.tiles.join('')==='0123':litPath().has(12)}
function fifthDraw(){
 const p=fifthPanel,ready=fifthReady();
 const box=$('weave');
 if(level===9){
  const glyphs=['M13 69L28 39 42 57 51 45 68 69ZM28 69V54L36 63V69M49 29a8 8 0 1 0 .1 0','M13 67L28 36 32 54 41 45 47 57 55 40 67 67ZM37 19L46 32 39 33 46 45M20 26L27 30M59 27L54 33','M13 40L17 58 33 71H47L63 58 67 40 58 48 56 53 40 60 24 53 22 48ZM40 20L50 34 40 49 30 34Z','M13 71H67M19 64V44L40 32 61 44V64ZM32 64V47H48V64M40 15V26M24 21L30 28M56 21L50 28'];
  function stars(n,x){return Array.from({length:n},(_,i)=>'<path fill="#ffe4a0" d="M'+x+' '+(51+(i-(n-1)/2)*14)+'l3 5 -3 5 -3 -5Z"/>').join('')}
  box.innerHTML=p.tiles.map((t,i)=>'<button aria-label="Tablet '+(i+1)+', '+tablets[t]+', left '+t+', right '+((t+1)%4)+'" aria-pressed="'+(p.picked===i)+'" onclick="fifthTurn('+i+')"><small>'+['I','II','III','IV'][i]+'</small><svg viewBox="0 0 80 104"><path d="'+glyphs[t]+'" fill="none" stroke="currentColor" stroke-width="2"/>'+stars(t,5)+stars((t+1)%4,75)+'</svg><span>'+tablets[t]+'</span></button>').join('');
  const count=p.tiles.slice(1).filter((x,i)=>x===p.tiles[i]+1).length;
  $('advice').textContent=ready?'Archive restored.':p.picked<0?count+' / 3 edges aligned':'Select the tablet to swap with '+tablets[p.tiles[p.picked]]+'.'
 }else{
  const lit=litPath(),xy=['32 0','64 32','32 64','0 32'];
  box.innerHTML=p.turns.map((n,i)=>{
   const [a,b]=threadEnds(i),d='M'+xy[a]+' Q32 32 '+xy[b];
   return '<button aria-label="Link '+(i+1)+(lit.has(i)?' connected':' disconnected')+'" class="'+(lit.has(i)?'lit':'')+'" onclick="fifthTurn('+i+')"><svg viewBox="0 0 64 64"><path d="'+d+'" stroke="currentColor" stroke-width="6" fill="none"/><path d="'+d+'" stroke="#f2fffc" opacity=".5" stroke-width="1.5" fill="none"/></svg></button>'
  }).join('');
  $('advice').textContent=ready?'All twelve monitors share one signal.':lit.size+' / 12 links connected'
 }
 $('gateTools').innerHTML=ready?button(level===9?'Play the record':'Follow the signal','resume();gameAPI.fifthSolved()','play','cta'):button('Hint · H','fifthHint()')+button('Reset','Object.assign(fifthPanel,fifthInitial());fifthDraw()')+button('Back','resume()','back')
}
function fifthTurn(i){
 const p=fifthPanel;
 if(level===9){
  const a=p.picked;
  if(a<0)p.picked=i;
  else{[p.tiles[i],p.tiles[a]]=[p.tiles[a],p.tiles[i]];p.picked=-1}
 }else p.turns[i]=(p.turns[i]+1)%4;
 fifthDraw();
 $('weave').children[i]?.focus({preventScroll:true})
}
function fifthHint(){
 if(fifthReady())return;
 const p=fifthPanel;
 if(level===9){
  const i=p.tiles.findIndex((x,j)=>x!==j);
  p.picked=-1;fifthDraw();$('advice').textContent='Swap '+tablets[p.tiles[i]]+' with '+tablets[i]+'.'
 }else{
  for(const i of threadPath){
   const e=threadEnds(i),period=Math.abs(e[0]-e[1])===2?2:4,n=(period-p.turns[i]%period)%period;
   if(n){$('advice').textContent='Row '+(Math.floor(i/4)+1)+', column '+(1+i%4)+'   ·   Turn '+(n===1?'once.':n+' times.');break}
  }
 }
}

// Release 7. The music file is only requested once the player enters these chapters.
var scoreSeven,mutedSeven=false,sounds8;
function sound8(key){
 if(typeof Audio==='undefined'||mutedSeven||!session||document.hidden||level<15)return;
 if(!sounds8)sounds8={};
 if(!sounds8[key]){
  const clip=new Audio(key+'.mp3');
  clip.volume=({clash:.57,pulse:.31,vanish:.8,tumbler:.59,whistle:.74})[key];
  sounds8[key]=clip
 }
 const clip=sounds8[key];
 clip.currentTime=0;clip.play().catch(()=>{})
}
try{mutedSeven=localStorage.getItem('firstlight-mute')==='1'}catch{}
function musicSeven(){
 if(typeof Audio==='undefined')return;
 if(mutedSeven||level<13||!session||document.hidden||['dead','pause','guide','menu','chapters','chapterPrompt'].includes(mode)){
  if(scoreSeven)scoreSeven.pause();
  if(sounds8)for(const clip of Object.values(sounds8))clip.pause();
  return
 }
 if(level===24&&step===18){if(scoreSeven)scoreSeven.pause();return}
 const track=level===23?(step<5?'seams.mp3':'harbour.mp3'):level===24?(step===26?'rain12.mp3':step===27?'harbour.mp3':step>=19?'hush.mp3':'flare.mp3'):level===21?'seams.mp3':level===22?'directive.mp3':level===19?'hush.mp3':level===20?'burn.mp3':level===17?'harbour.mp3':level===18?'refuge.mp3':'meridian.mp3';
 if(!scoreSeven||scoreSeven.dataset.track!==track){
  if(scoreSeven)scoreSeven.pause();
  scoreSeven=new Audio(track);scoreSeven.dataset.track=track;scoreSeven.loop=true;scoreSeven.volume=.37
 }
 if(scoreSeven.paused)scoreSeven.play().catch(()=>{})
}
function toggleSeven(){
 mutedSeven=!mutedSeven;
 try{localStorage.setItem('firstlight-mute',mutedSeven?'1':'0')}catch{}
 musicSeven();if(mode==='pause')pauseGame()
}
addEventListener('visibilitychange',musicSeven);
let board7;
const filesSeven=[
 ['Pressure print','The palm under the wet ink has my broken lifeline. Even the nick I got this morning is there.'],
 ['Paper stock','The pages came from an old municipal ledger. Anyone with a library card could have bought it.'],
 ['Transit seal','The book went into the tube tomorrow at 06:10. It arrived here yesterday at 23:40. Both stamps are intact.'],
 ['Room light','The lamp went out for six seconds. The rest of the building stayed lit.']
];
const relaysSeven=[
 ['Kryos','02:08','The prison clock stopped just as Lyra reached the bridge.'],
 ['Aetheris','02:17','Malgrath’s reactor opened on a frequency Darius could read.'],
 ['Veyra','01:52','The signal vault stood open before Riven boarded the train.']
];
function openSeven(k,reset=false){
 if(reset||!board7||board7.k!==k)board7={k,picks:[],wheels:[4,3,5],stones:[0,0,1,0,0],msg:'',turn:0};
 drawSeven()
}
function sevenReady(){
 const {k,picks:p,wheels:w,stones:s}=board7;
 return k==='proof'?p.length===2&&p.includes(0)&&p.includes(2):k==='route'?p.join()==='2,0,1':k==='stars'?w.every(i=>i===0):s.every(Boolean)
}
function drawSeven(){
 const {k,picks,wheels,stones,msg}=board7;
 const [eyebrow,title,brief,submit]={
  proof:['Veyra   /   Evidence room','Who sent the book?','Link the two exhibits that establish both the sender and the impossible journey.','Link evidence'],
  route:['Relay tower   /   Intercept','One hand at work','Three victories. The same carrier wave. Select the signals from earliest to latest to trace their source.','Locate source'],
  stars:['West dome   /   Meridian instrument','The three wandering stars','Move each star to the gold mark at twelve o’clock. The outer dial also turns the middle dial.','Test alignment'],
  stones:['Architect sanctuary   /   Counterweight','Reverse the fall','Raise all five stones above the gold line. Each stone reverses its own gravity and that of its immediate neighbours.','Open sanctuary']
 }[k];
 let body='';
 if(k==='proof'||k==='route'){
  body='<div class="records7 '+k+'">'+(k==='proof'?filesSeven:relaysSeven).map(([a,b,c],i)=>{
   const n=picks.indexOf(i);
   return '<button aria-pressed="'+(n!==-1)+'" onclick="chooseSeven('+i+')" class="sample7"><small>'+(n<0?'0'+(i+1):k==='proof'?'Linked':'Signal '+(n+1))+'</small><strong>'+a+'</strong>'+(c?'<b>'+b+'</b>':'')+'<span>'+(c||b)+'</span></button>'
  }).join('')+'</div>'
 }else if(k==='stars'){
  let rings=wheels.map((turn,i)=>{
   const r=105-i*29,angle=turn*60;
   return '<g transform="rotate('+angle+' 130 130)"><circle class="ring7" cx="130" cy="130" r="'+r+'"/>'+[0,1,2,3,4,5].map(j=>'<path transform="rotate('+j*60+' 130 130)" d="M130 '+(127-r)+'v6"/>').join('')+'<circle class="star7" cx="130" cy="'+(130-r)+'" r="7"/></g>'
  }).join('');
  body='<div class="stars7"><svg viewBox="0 0 260 260" aria-label="Meridian dial"><circle cx="130" cy="130" r="116" stroke-dasharray="1 6"/><path d="M130 12 V130" stroke="#ffbf65"/><path fill="#ffbf65" d="M125 4h10l-5 9z"/>'+rings+'<circle cx="130" cy="130" r="10" fill="#ffcd77"/></svg><div>'+wheels.map((q,i)=>button((i+1)+' &nbsp; '+['Outer','Middle','Inner'][i]+' &nbsp; <b>'+(q?q*60+'°':'Aligned')+'</b>','chooseSeven('+i+')',null,'sample7')).join('')+'</div></div>'
 }else{
  body='<div class="gravity7">'+stones.map((q,i)=>'<button aria-label="Stone '+(i+1)+(q?' raised':' lowered')+'" onclick="chooseSeven('+i+')" class="'+(q?'raised':'')+'"><i></i><small>0'+(i+1)+'</small></button>').join('')+'</div>'
 }
 const solved=sevenReady();
 swap('puzzle','<div class="panel lab7"><section><small>'+eyebrow+'</small><h2>'+title+'</h2><p>'+brief+'</p>'+body+
 '<div class="response7" role="status">'+(msg||(solved?'Ready to confirm.':'Choose a control or press its number.'))+'</div><div class="commands7">'+'<button class="cta" onclick="submitSeven()">'+submit+'</button>'+button('Hint · H','hintSeven()',null,'secondary')+button('Reset','openSeven(board7.k,true)',null,'secondary')+button('Back','resume()',null,'secondary')+'</div></section></div>')
}
function chooseSeven(i){
 if(mode!=='puzzle'||!board7)return;
 const b=board7,{k,picks:p,wheels:w,stones:s}=b;b.msg='';
 if(k==='proof'||k==='route'){
  if(i>=(k==='proof'?4:3))return;
  if(p.includes(i))p.splice(p.indexOf(i),1);else{if(k==='proof'&&p.length===2)p.shift();p.push(i)}
 }else if(k==='stars'){
  if(i>=3)return;
  w[i]=(w[i]+1)%6;if(i===0)w[1]=(w[1]+1)%6;
  if(!b.turn++)b.msg='Vaelith   /   “From the start, two outer turns, one middle, one inner. That took you seven years.”'
 }else for(let j=Math.max(0,i-1);j<=Math.min(4,i+1);j++)s[j]=1-s[j];
 drawSeven()
}
function hintSeven(){
 const b=board7;
 if(sevenReady())b.msg='Confirm the result with Enter.';
 else if(b.k==='proof')b.msg='Use the fresh injury to identify the sender. Which exhibit has two dates?';
 else if(b.k==='route')b.msg='Begin before 02:00. Select Veyra, Kryos, then Aetheris.';
 else if(b.k==='stars'){
  const j=b.wheels.findIndex(i=>i);
  b.msg='Turn the '+['outer','middle','inner'][j]+' dial '+(6-b.wheels[j])+' more time'+(b.wheels[j]===5?'':'s')+'.'
 }else{
  for(let mask=1;mask<32;mask++){
   const flip=i=>i<0||i>4?0:(mask>>i)&1;
   if(b.stones.every((x,i)=>x^flip(i-1)^flip(i)^flip(i+1))){
    b.msg='Reverse stone '+(1+b.stones.findIndex((_,i)=>flip(i)))+' next.';break
   }
  }
 }
 drawSeven()
}
function submitSeven(){
 if(mode!=='puzzle'||level<13)return;
 if(!sevenReady()){
  board7.msg=({proof:'The paper and lamp could belong to anyone. Check the hand and the journey.',route:'Check the stamps. The first transmission came from Veyra.',stars:'The bright stars must all sit on the vertical gold line.',stones:'Some stones are still below the line. Press H to locate the next switch.'})[board7.k];
  drawSeven();return
 }
 const k=board7.k;board7=null;resume();gameAPI.resolveSeven(k)
}

// Linked tumblers. Adjusting an outer pin never moves one already solved.
let picks8;
function lock8(pins){
 picks8=pins;
 const back=step===7;
 dialog('puzzle','<small>Eidolon &nbsp; / &nbsp; '+(back?'03 &nbsp; Home':'Sanctuary entrance')+'</small><h2>'+(back?'Let them go':'The lock')+'</h2><p>Line up the diamonds on the green thread. Lifting a pin moves its '+(back?'left':'right')+' neighbour too. Pins wrap around after four positions.</p><div id="pins8"></div><div role="status" id="note8"></div>'+button(back?'Break the illusion':'Turn the lock','turn8()',null,'cta')+'<div class="controls8">'+button('Hint · H','pickHint8()',null,'secondary')+button('Step away','resume()',null,'secondary')+'</div>');
 drawPins8()
}
function drawPins8(){
 $('pins8').innerHTML=picks8.map((p,i)=>'<button aria-label="Lift pin '+(i+1)+', position '+(p+1)+' of 4" onclick="lift8('+i+')" class="'+(p===2?'aligned':'')+'"><i style="bottom:'+(12.5+25*p)+'%"></i><span>'+(i+1)+'</span></button>').join('');
 txt8(picks8.every(p=>p===2)?'All pins aligned. Press Enter.':picks8.filter(p=>p===2).length+' / '+picks8.length+' aligned   ·   Click a pin or press 1–'+picks8.length)
}
function txt8(t){$('note8').textContent=t}
function lift8(i){
 if(i>=picks8.length)return;
 sound8('tumbler');
 for(const j of [i,i+(step===7?-1:1)])if(j>=0&&j<picks8.length)picks8[j]=(picks8[j]+1)%4;
 drawPins8()
}
function pickHint8(){
 const i=step===7?picks8.map(p=>p!==2).lastIndexOf(true):picks8.findIndex(p=>p!==2);
 txt8(i<0?'The lock is ready. Press Enter.':'Lift pin '+(i+1)+' × '+((6-picks8[i])%4)+'. Work from the '+(step===7?'right.':'left.'))
}
function turn8(){
 if(picks8.some(p=>p!==2)){pickHint8();return}
 resume();gameAPI.resolveEight()
}

// The Hollow. The light follows a connected path from the left edge.
let matrix9;
function board9(b){
 matrix9=b;draw9()
}
function buildBoard9(k){
 if(k===7)return {radio:true,knobs:[1,3,2],tune:[3,1,4]};
 const path=k===0?[3,0,1,4,5]:[3,6,7,4,1,2,5];
 const tiles=Array(9).fill(null);
 for(const [i,index] of path.entries()){
  const dir=diff=>[-3,1,3,-1].indexOf(diff);
  const ports=[i?dir(path[i-1]-index):3,i===path.length-1?1:dir(path[i+1]-index)];
  tiles[index]={ports,rot:[1,3,1,2,1,1,2,3,2][index]}
 }
 return {path,tiles}
}
function good9(t){return t.ports.every(p=>t.ports.includes((p+t.rot)%4))}
function ready9(){
 const b=matrix9;
 return b.radio?b.knobs.every((v,i)=>v===b.tune[i]):b.path.every(i=>good9(b.tiles[i]))
}
function signal9(values){
 let d='';
 for(let i=0;i<=360;i++){
  const y=values.reduce((s,v,j)=>s+(4+v*3.8)*Math.sin((j+1)*i*Math.PI/45),0);
  d+=(i?'L':'M')+i+' '+(56+y).toFixed(2)
 }
 return d
}
function draw9(msg=''){
 const b=matrix9,ok=ready9(),radio=b.radio;
 let text='',body='';
 if(radio){
  const trace=(values,c,w)=>'<path d="'+signal9(values)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>';
  body='<svg class="trace9" viewBox="0 0 360 112" aria-label="Received and reference signals">'+trace(b.tune,'#ffbf6a',3)+trace(b.knobs,'#80faff',1.65)+'</svg><div class="bands9">'+b.knobs.map((v,i)=>'<button onclick="rotate9('+i+')" aria-label="Band '+(i+1)+', level '+v+'"><b>'+['Low','Mid','High'][i]+'</b><i>'+[1,2,3,4].map(j=>'<u class="'+(v>=j?'on':'')+(j===b.tune[i]?' target':'')+'"></u>').join('')+'</i>'+v+' / 4</button>').join('')+'</div>';
  text='Match the cyan signal to the gold recording. Click a band or press 1–3. Each band wraps after four.'
 }else{
  let active=true;
  const lit=new Set();
  for(const i of b.path){
   if(!good9(b.tiles[i]))active=false;
   if(active)lit.add(i)
  }
  const end=['50 0','100 50','50 100','0 50'];
  body='<div class="route9">'+b.tiles.map((t,i)=>{
   if(!t)return '<div class="blank9">·</div>';
   const a=t.ports.map(p=>(p+t.rot)%4);
   return '<button class="'+(lit.has(i)?'lit9':'')+'" aria-label="Rotate tile '+(i+1)+', '+a.map(p=>['north','east','south','west'][p]).join(' and ')+'" onclick="rotate9('+i+')"><svg viewBox="0 0 100 100"><path d="M'+end[a[0]]+'L50 50L'+end[a[1]]+'" fill="none" stroke="currentColor" stroke-width="7"/><circle cx="50" cy="50" r="11" fill="#081523" stroke="currentColor" stroke-width="4"/></svg><small>'+(i+1)+'</small></button>'
  }).join('')+'</div>';
  text='Join the two side lights. Click a numbered tile or press its number to turn it clockwise. Start at the blue light.'
 }
 dialog('puzzle','<small>'+ (radio?'Elarion   /   Open frequency':'The Hollow   /   Phase circuit') +'</small><h2>'+(radio?'Find the voices':step===0?'Open the seam':'Restore the line')+'</h2><p>'+text+'</p>'+body+'<div id="feedback9" role="status">'+(ok?(radio?'Signal matched.':'Circuit complete.')+' Press Enter.':msg||'H   ·   Show next move')+'</div>'+button(radio?'Listen':step===0?'Open passage':'Start the Engine model','submit9()',null,'cta')+'<div class="controls8">'+button('Hint · H','hint9()',null,'secondary')+button('Step away','resume()',null,'secondary')+'</div>');
 const el=$('feedback9');if(el.scrollIntoView&&innerHeight<620)el.scrollIntoView({block:'nearest'})
}
function rotate9(i){
 const b=matrix9;
 if(b.radio){if(i>2)return;b.knobs[i]=b.knobs[i]%4+1}
 else{const t=b.tiles[i];if(!t)return;t.rot=(t.rot+1)%4}
 sound8('tumbler');draw9()
}
function hint9(){
 const b=matrix9;if(ready9())return;
 const i=b.radio?b.knobs.findIndex((v,j)=>v!==b.tune[j]):b.path.find(j=>!good9(b.tiles[j]));
 $('feedback9').textContent=b.radio?'Set band '+(i+1)+' to level '+b.tune[i]+'.':'Turn tile '+(i+1)+' clockwise. Follow the cyan light.'
}
function submit9(){
 if(!ready9()){hint9();return}
 resume();gameAPI.solveNine()
}

// The survey seal, the Architects' wheel and the fleet assignment board.
let panel10;
function panelState10(kind){
 if(kind==='seal')return {kind,slots:[1,1,1],goal:[2,4,3],names:['Moons','Tides','Towers'],title:'The survey seal',clue:'“Twice as many tides as moons. One more tower than moons. Nine in all.”',limit:5};
 if(kind==='fleet')return {kind,slots:[0,1,2],goal:[2,0,1],names:['Vanguard','Transports','Rear guard'],options:['Kite','Heron','Swift'],title:'Call the wings',clue:'Heron will hold the rear. Kite carries the wounded. Swift has clearance to fly ahead.',limit:3};
 return {kind,slots:[1,0,1,1],goal:[1,1,1,1],names:['North','East','South','West'],title:'Twelve independent minds',clue:'Each switch changes its own three seats and both neighbouring groups. Light all twelve seats.'}
}
function ready10(b){return b.slots.every((n,i)=>n===b.goal[i])}
function invert10(row,n){return row.map((v,i)=>i===(n+2)%4?v:1-v)}
function show10(b){
 panel10=b;
 const r=b.kind==='wheel';
 dialog('puzzle','<div class="board10"><small>'+(b.kind==='fleet'?'Phoenix   /   Fleet command':'Orinth   /   Expedition notes')+'</small><h2>'+b.title+'</h2><p>'+b.clue+'</p>'+(r?'<svg id="dial10" viewBox="-120 -120 240 240" role="img" aria-label="Twelve seats"></svg>':'')+'<div class="choices10">'+b.names.map((s,i)=>'<button id="pick10-'+i+'" onclick="change10('+i+')"><small>'+(i+1)+' · '+s+'</small><strong id="slot10-'+i+'"></strong></button>').join('')+'</div><div id="feed10" role="status"></div><div class="foot10">'+button('Back','resume()',null,'secondary')+button('Hint · H','hint10()',null,'secondary')+button(b.kind==='fleet'?'Launch':'Confirm','submit10()',null,'cta')+'</div></div>');
 paint10()
}
function paint10(msg){
 const b=panel10,r=b.kind==='wheel';
 if(r){
  let svg='<circle r="91" fill="#142630" stroke="#957040" stroke-width="2"/><circle r="58" fill="#081827" stroke="#376078"/>';
  for(let i=0;i<12;i++){
   const c=b.slots[Math.floor(i/3)]?'#8bffea':'#6d7481';
   svg+='<g transform="rotate('+((i-1)*30)+')"><path d="M0 -22V-77" stroke="'+c+'" stroke-width="2"/><circle cy="-91" r="11" stroke="'+c+'" stroke-width="3" fill="'+(b.slots[Math.floor(i/3)]?c:'#091320')+'"/></g>'
  }
  $('dial10').innerHTML=svg+'<circle r="33" fill="#10223a" stroke="#ffc478"/><text fill="white" font-size="21" text-anchor="middle" y="7">'+b.slots.reduce((a,n)=>a+n*3,0)+'/12</text>'
 }
 b.slots.forEach((n,i)=>{
  $('slot10-'+i).textContent=r?(n?'Lit':'Dark'):b.options?b.options[n]:n;
  $('pick10-'+i).classList.toggle('lit',r&&!!n)
 });
 $('feed10').textContent=msg||(ready10(b)?(b.options?'All wings reporting. Ready to launch.':'Mechanism aligned. Confirm to proceed.'):'Tap a control or use keys 1–'+b.names.length+'.')
}
function change10(i){
 const b=panel10;
 if(!b||mode!=='puzzle'||i>=b.slots.length)return;
 if(b.kind==='wheel')b.slots=invert10(b.slots,i);
 else if(b.options){
  const j=b.slots.indexOf((b.slots[i]+1)%3);
  [b.slots[i],b.slots[j]]=[b.slots[j],b.slots[i]]
 }else b.slots[i]=b.slots[i]%b.limit+1;
 sound8('tumbler');paint10()
}
function hint10(){
 const b=panel10;
 if(ready10(b)){paint10();return}
 if(b.kind==='wheel'){
  // The four switches commute and cancel in pairs. Try each subset once.
  for(let mask=1;mask<16;mask++){
   let row=b.slots,first=-1;
   for(let i=0;i<4;i++)if(mask&(1<<i)){row=invert10(row,i);if(first<0)first=i}
   if(row.every(Boolean)){paint10('Use '+b.names[first]+' ('+(first+1)+') next.');return}
  }
 }else{
  if(b.options){
   // One tap swaps two assignments. Leave every correctly placed wing alone.
   const i=b.slots.findIndex((n,j)=>{
    const other=b.slots.indexOf((n+1)%3);
    return n!==b.goal[j]&&b.slots[other]!==b.goal[other]
   });
   paint10('Tap '+b.names[i]+' ('+(i+1)+') once to swap two wings.')
  }else{
   const i=b.slots.findIndex((v,j)=>v!==b.goal[j]);
   paint10('Set '+b.names[i].toLowerCase()+' to '+b.goal[i]+'.')
  }
 }
}
function submit10(){
 if(mode!=='puzzle'||!panel10)return;
 if(!ready10(panel10)){paint10(panel10.kind==='fleet'?'Check who is carrying the wounded. H gives a placement.':'The seal is still locked. H suggests the next move.');return}
 resume();gameAPI.solveTen()
}

// The four consoles keep their state when the player steps away.
let console11;
function evidence11(kind){
 const stories={
  voices:['Riven’s memories','A familiar gesture',[
   ['A key','“You don’t have to sneak in. I left this for you.”','At the old front door, his father waits with an open palm.',['Slip the key into his hand','Aim at the lock','Erase the address'],0,'Riven  /  He’d turn it twice. Once was never enough.'],
   ['A place at dinner','“Your mother thinks I don’t notice.”','His father slides the bread across. The two ends are gone.',['Hide the silver','Pour the tea','Save him the crust'],2,'Riven  /  Dad hated the crust. He saved it for me.'],
   ['A promise','“If I ask you to leave me here, come and get me anyway.”','A man with an orange scarf stands unarmed in the doorway.',['Close the door','Take Cassian’s hand','Raise the gun'],1,'Riven  /  I don’t know his name yet. I know I’m glad he came.']
  ]],
  terms:['Inheritance   /   Trial 04','One unscripted morning',[
   ['The original','“Which coat today?”','The child likes yellow. Her friend is shivering. She gives the coat away and runs into the rain.',['She refuses to go out','She helps her friend','She puts on the coat'],1,'Mira  /  She saw someone who needed it more.'],
   ['The restoration','“Which coat today?”','At every trial the child puts on yellow and walks away. The system overrides her reach towards her friend.',['The system fixes her choice','She lost her memory','The weather changed'],0,'Seraphyne  /  She always turned around for that boy.'],
   ['The price','“They will be exactly as you remember.”','The promise preserves every face. Even the smallest departure from the plan is corrected.',['The promise guarantees freedom','The copy needs more time','No one can change their mind'],2,'Mira  /  Show her what he took away.']
  ]]
 };
 if(stories[kind]){
  const [tag,title,cards]=stories[kind];
  return {kind,tag,title,cards,round:0,pick:-1}
 }
 const f=kind==='wires';
 return {kind,tag:f?'Citadel   /   Switchboard':'Atlas-9   /   Local memory',title:f?'Keep the escape routes live':'Memory or command?',
  rows:f?['Feed 1','Feed 2','Feed 3','Feed 4','Feed 5']:['I held the hangar door for a child.','Return the Twelve to the Creator.','Erase all witnesses.','Riven left the channel open.','Silence the medics.','I was afraid of what I would do.'],
  selected:[],route:[3,0,4,2,1],goal:f?[0,2,4]:[1,2,4]}
}
function show11(b){
 console11=b;
 dialog('puzzle','<div class="panel11"><small>'+b.tag+'</small><h2>'+b.title+'</h2><div id="body11"></div><p id="note11" role="status"></p><div class="foot10">'+button('Back','resume()',null,'secondary')+button('Hint · H','hint11()',null,'secondary')+button(b.cards?'Recall':'Apply','commit11()',null,'cta')+'</div></div>');
 draw11()
}
function wires11(b){
 let s='<svg viewBox="0 0 500 175" role="img" aria-label="Feed destinations" class="loom11">';
 b.route.forEach((to,i)=>{
  const y=18+i*35,end=18+to*35,c=to===0||to===2?'#75f7dc':'#ff8f81',cut=b.selected.includes(i);
  const path='M80 '+y+' C240 '+y+' 236 '+end+' 389 '+end;
  s+='<path d="'+path+'" stroke="#071528" stroke-width="9"/><path d="'+path+'" stroke="'+(cut?'#84909e':c)+'" stroke-width="3" '+(cut?'stroke-dasharray="4 7"':'')+'/><text x="4" y="'+(y+5)+'" fill="white">Feed '+(i+1)+'</text><text x="396" y="'+(end+5)+'" fill="'+c+'">'+(to===0||to===2?'Escape':'Gun')+' '+(to+1)+'</text>'
 });
 return s+'</svg>'
}
function draw11(){
 const b=console11,c=b.cards&&b.cards[b.round],f=b.kind==='wires';
 const intro=c?'<small>'+num(b.round+1)+' / 03 &nbsp; · &nbsp; '+c[0]+'</small><blockquote>'+c[1]+'</blockquote><p>'+c[2]+'</p>':f?'<p>Cut the three gun feeds. Keep both escape routes lit.</p>'+wires11(b):'<p>Mark the three orders for deletion. Keep the memories.</p>';
 $('body11').innerHTML=intro+'<div class="picks11 '+(f?'feeds11':'')+'">'+(c?c[3]:b.rows).map((label,i)=>{
  const selected=c?i===b.pick:b.selected.includes(i);
  const dest=f?' aria-label="Feed '+(i+1)+' to '+([0,2].includes(b.route[i])?'escape route':'gun')+' '+(b.route[i]+1)+'"':'';
  return '<button type="button" aria-pressed="'+selected+'"'+dest+' onclick="pick11('+i+')"><b>'+(i+1)+'</b>'+(f?(selected?'Cut':'Live'):label)+(selected&&!f&&!c?'<small>Delete</small>':'')+'</button>'
 }).join('')+'</div>';
 $('note11').textContent=c?'Choose a response and press Recall.':b.selected.length+' / 3 marked'
}
function pick11(i){
 const b=console11;
 if(mode!=='puzzle'||!b||b.closed)return;
 if(b.cards){
  if(i<0||i>2)return;
  b.pick=i
 }else{
  if(i<0||i>=b.rows.length)return;
  if(b.selected.includes(i))b.selected=b.selected.filter(n=>n!==i);else b.selected.push(i)
 }
 sound8('tumbler');draw11()
}
function hint11(){
 const b=console11;
 if(b.cards){$('note11').textContent='Try '+(b.cards[b.round][4]+1)+' · '+b.cards[b.round][3][b.cards[b.round][4]]+'.';return}
 const wrong=b.selected.find(i=>!b.goal.includes(i)),missing=b.goal.find(i=>!b.selected.includes(i));
 $('note11').textContent=wrong!==undefined?'Restore '+(wrong+1)+'. It must survive.':missing!==undefined?'Mark '+(missing+1)+' next.':'Ready. Press Apply.'
}
function commit11(){
 const b=console11;
 if(mode!=='puzzle'||!b||b.closed)return;
 if(b.cards){
  const c=b.cards[b.round];
  if(b.pick!==c[4]){$('note11').textContent='Look again. '+c[1];return}
  if(++b.round<b.cards.length){b.pick=-1;draw11();$('note11').textContent=c[5];sound8('vanish');return}
 }else if(b.selected.length!==3||!b.goal.every(i=>b.selected.includes(i))){
  $('note11').textContent=b.kind==='wires'?'Check the escape routes. H will trace one feed.':'Keep what happened. Remove only what you are ordered to do.';return
 }
 b.closed=true;resume();gameAPI.solveEleven()
}

// Final act. Selection panels pause the world, including timed encounters.
const team12=[
 ['Cassian','Riven, I left you outside the vault because I didn’t trust you. I was wrong.','Riven','You can make it up to me. Next locked door is yours.'],
 ['Elara','I’ve done the calculations in three different alphabets. I have no idea if this will work.','Kaia','Leave yourself a blank page, then.'],
 ['Zevran','When I get close enough to strike him, what if all I see is my father?','Kaia','Then he’ll see his son. I’m counting on that.'],
 ['Nyra','I kept the left seat empty for the whole flight. My brother always said the view was better.','Kaia','We’ll find out on the way back.'],
 ['Darius','I finished your field kit. There’s a little heat switch by your thumb.','Kaia','For the gun?','Darius','For your hands. You said you were cold.'],
 ['Lyra','I used to wind the same watch every night, just to listen to time moving forward.','Kaia','Keep winding it.'],
 ['Riven','Cassian just apologised. I’d give you a recording, but some things are worth keeping.','Kaia','You recorded it?','Riven','Twice.'],
 ['Soren','When my brother was scared we’d stand back to back. Didn’t even have to talk.','Kaia','Stay a minute, then.'],
 ['Mira','You can stop testing your hands. The nerves are fine.','Kaia','I know. I’m trying to remember the last time I needed gloves.'],
 ['Atlas-9','What does it feel like to have a future?','Kaia','A little like missing a step on the stairs.','Atlas-9','I would like to try that.'],
 null,
 ['Orion','My grandfather’s rubbing has a scratch under the throne. It’s the outline of another seat.','Kaia','Put it in Elara’s notebook. She’ll want to see it.']
];
const puzzles12={
 logic:[
  ['A clock loses a second','Before   13  ·  9  ·  6   /   After   4  ·  9  ·  12','Which channel keeps its value?',['Left','Middle','Right'],1],
  ['A map turns over','Before   A—B   C—D   E—F   /   After   F—E   A—C   D—B','Which pair stays linked?',['A and B','C and D','E and F'],2],
  ['A system changes its alphabet','First   1 + 8   /   Second   4 + 5   /   Third   7 + 2','What stays the same?',['The sum','The difference','The first number'],0]],
 truth:[
  ['Mira’s daughter','The star sticker on Mira’s coat says “Three taps means I’m here. Two means I know.”','Mira knocks three times. What should she hear?',['Her own voice','Two taps','Three taps'],1],
  ['Riven’s kitchen','The sugar tin reads “One spoon. Two if Dad’s watching.” His father comes in.','Which cup belongs to Riven?',['The empty one','One spoon','Two spoons'],2],
  ['A way out','A perfect copy repeats the same words, down to the breath. One voice changes.','Who can choose to leave?',['The one who disagrees','The one who repeats','The loudest voice'],0]],
 chairs:[
  ['The inscription','The detective traced twelve independent signatures. The archaeologist reads “No seat above another.”','Who can decipher the remaining glyphs?',['Orion','Mira','Lyra'],0],
  ['The operating system','A single owner still has permission to override the others.','Who can rebuild the machine from within?',['Cassian','Atlas-9','Riven'],1],
  ['The clocks','The new system hears twelve votes from twelve different centuries.','Whose power brings them into the same second?',['Soren','Nyra','Lyra'],2]]
};
let pane12;
function open12(d,kind,i){
 pane12={d,kind,i};draw12()
}
function draw12(){
 const {d,kind,i}=pane12;
 let title='',desc='',tag='Citadel of Zero',options=[],foot='Return',go='resume()';
 if(kind==='talk'){
  const a=team12[i];title=cast[i][0];tag='The last watch';
  for(let j=0;j<a.length;j+=2)desc+='<p><small>'+a[j]+'</small><br>'+a[j+1]+'</p>'
 }else if(kind==='fate'){
  title=i?'Final Collapse':'Perfect Continuum';desc=i?'<p>Destroy the Engine. The people in the Hollow lose their last refuge. No civilisation survives.</p>':'<p>Everyone comes home. One mind chooses every day of their lives, forever.</p>';
  desc+='<p>Elara   /   We can leave both untouched. Let me look around.</p>';foot='Step away'
 }else if(kind==='kit'){
  title='Two cells left';tag='Darius   /   Field workshop';
  desc='<p>Power two modules. Your choices carry into the final battle.</p>';
  options=['Armour   ·   Reduce incoming damage','Coils   ·   Charge the forge faster','Guidance   ·   Wider flight gates','Tactic   ·   '+(d.aggressive?'Assault, fewer enemy waves':'Guard, slower attacks')];foot='Equip and leave';go='apply12()'
 }else{
  const a=puzzles12[kind][d.round];title=a[0];desc='<blockquote>'+a[1]+'</blockquote><p>'+a[2]+'</p>';tag='Connection   /   '+(d.round+1)+' of 3';options=a[3];foot='Confirm';go='apply12()'
 }
 const html=options.map((t,j)=>'<button aria-pressed="'+(kind==='kit'?(j===3?d.aggressive:d.cells.includes(j)):j===d.pick)+'" onclick="pick12('+j+')"><b>'+(j+1)+'</b>'+t+'</button>').join('');
 dialog('puzzle','<div class="panel11"><small>'+tag+'</small><h2>'+title+'</h2>'+desc+'<div class="picks11">'+html+'</div><div id="note11">'+(d.note||'')+'</div><div class="foot10">'+(options.length?button('Back','resume()',null,'secondary')+button('Hint · H','hint12()',null,'secondary'):'')+button(foot,go,'play','cta')+'</div></div>')
}
function pick12(i){
 const {d,kind}=pane12;d.note='';
 if(kind==='kit'){
  if(i===3)d.aggressive=!d.aggressive;
  else if(i>=0&&i<3){
   if(d.cells.includes(i))d.cells=d.cells.filter(n=>n!==i);
   else if(d.cells.length<2)d.cells.push(i);
   else d.note='Deselect a powered module first.'
  }
 }else if(puzzles12[kind]&&i>=0&&i<3)d.pick=i;else return;
 sound8('tumbler');draw12()
}
function hint12(){
 const {d,kind}=pane12;
 if(kind==='kit')d.note='Choose two of the first three. The fourth toggles your tactic.';
 else if(puzzles12[kind]){const a=puzzles12[kind][d.round];d.note='Try '+(a[4]+1)+' · '+a[3][a[4]]}
 $('note11').textContent=d.note||''
}
function apply12(){
 const {d,kind}=pane12;
 if(kind==='kit'){
  if(d.cells.length!==2){$('note11').textContent='Select exactly two modules.';return}
  save.gear12={cells:d.cells.slice(),assault:d.aggressive};persist()
 }else if(puzzles12[kind]){
  if(puzzles12[kind][d.round][4]!==d.pick){$('note11').textContent='That signal changed. Compare the clues again or press H.';return}
  d.round++;d.pick=-1;d.note='';
  if(d.round<3){draw12();return}
 }else{resume();return}
 resume();gameAPI.solve12()
}
function credits12(){
 const tag=save.done.length===25?'All 25 chapters complete':'The last horizon';
 session=false;
 dialog('credits','<small>'+tag+'</small><h2>A tomorrow unwritten</h2><p>The future belongs to those who choose it.</p><small>'+save.done.length+' / 25 chapters   ·   '+save.fragments.length+' / 25 memories</small><p>The twelve heroes’ lives after the restoration are now in Characters.</p>'+button('After the credits','contact12()','play','cta')+button('Characters','archive()',null,'secondary')+button('Chapter select','chaptersPage()',null,'secondary')+button('Main menu','menu()',null,'secondary'))
}
function contact12(){
 level=24;step=27;session=true;
 cut([
 ['Observation facility   /   Years later','A grey-haired man is feeding crumbs to a bird outside his window. Zevran places a tiny metal compass on the table.'],
 ['Vaelith','“Where did you find this?”'],['Zevran','“Beyond the mapped universe. Why?”'],
 ['Vaelith','“Because this was here before the Architects.”'],
 ['An unknown symbol','The compass unfolds into a map. Beyond the outermost galaxy a structure larger than the known universe blinks awake. Vaelith looks afraid.'],
 ['Transmission','“Continuum cycle terminated. Independent universe confirmed. Initiating first contact.”']
 ],menu,false,'First contact');
 $('sky').style.cssText='display:block;background:url(cosmos.webp) center/cover'
}
