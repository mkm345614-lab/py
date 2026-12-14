package com.example.backup;

import org.bukkit.Bukkit;
import org.bukkit.Location;
import org.bukkit.World;
import org.bukkit.command.Command;
import org.bukkit.command.CommandSender;
import org.bukkit.configuration.ConfigurationSection;
import org.bukkit.configuration.file.FileConfiguration;
import org.bukkit.configuration.file.YamlConfiguration;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.inventory.ItemStack;
import org.bukkit.plugin.java.JavaPlugin;

import java.io.File;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;

public class InventoryBackupPlugin extends JavaPlugin implements Listener {

    private File dataFile;
    private FileConfiguration dataConfig;

    @Override
    public void onEnable() {
        createDataFile();
        Bukkit.getPluginManager().registerEvents(this, this);

        // حفظ تلقائي كل دقيقتين (2400 tick)
        Bukkit.getScheduler().runTaskTimer(this, () -> {
            saveAllOnlinePlayers();
            getLogger().info("[AutoSave] Saved data for " + Bukkit.getOnlinePlayers().size() + " online players.");
        }, 2400L, 2400L);

        restoreAllOnlinePlayers();
        getLogger().info("InventoryBackupPlugin enabled and ready!");
    }

    @Override
    public void onDisable() {
        saveAllOnlinePlayers();
        getLogger().info("InventoryBackupPlugin disabled and saved all player data.");
    }

    private void createDataFile() {
        if (!getDataFolder().exists()) {
            getDataFolder().mkdirs();
        }
        dataFile = new File(getDataFolder(), "players_backup.yml");
        if (!dataFile.exists()) {
            try {
                dataFile.createNewFile();
                getLogger().info("Created players_backup.yml at: " + dataFile.getAbsolutePath());
            } catch (IOException e) {
                getLogger().severe("Could not create players_backup.yml!");
                e.printStackTrace();
            }
        }
        dataConfig = YamlConfiguration.loadConfiguration(dataFile);
    }

    public void savePlayer(Player player) {
        String base = "players." + player.getUniqueId();
        dataConfig.set(base + ".name", player.getName());
        dataConfig.set(base + ".xp", player.getExp());
        dataConfig.set(base + ".level", player.getLevel());
        dataConfig.set(base + ".inventory", Arrays.asList(player.getInventory().getContents()));
        dataConfig.set(base + ".armor", Arrays.asList(player.getInventory().getArmorContents()));
        dataConfig.set(base + ".enderchest", Arrays.asList(player.getEnderChest().getContents()));

        Location loc = player.getLocation();
        if (loc.getWorld() != null) {
            dataConfig.set(base + ".location.world", loc.getWorld().getName());
            dataConfig.set(base + ".location.x", loc.getX());
            dataConfig.set(base + ".location.y", loc.getY());
            dataConfig.set(base + ".location.z", loc.getZ());
            dataConfig.set(base + ".location.yaw", loc.getYaw());
            dataConfig.set(base + ".location.pitch", loc.getPitch());
        }

        dataConfig.set(base + ".restored", false);
        saveConfigFile();
    }

    public void saveAllOnlinePlayers() {
        for (Player player : Bukkit.getOnlinePlayers()) {
            savePlayer(player);
        }
    }

    public void restorePlayer(Player player) {
        String base = "players." + player.getUniqueId();
        ConfigurationSection section = dataConfig.getConfigurationSection(base);
        if (section == null) return;

        boolean alreadyRestored = section.getBoolean("restored", false);
        if (alreadyRestored) return;

        player.setExp((float) section.getDouble("xp", 0.0));
        player.setLevel(section.getInt("level", 0));

        List<?> invList = section.getList("inventory");
        if (invList != null) {
            ItemStack[] contents = invList.stream()
                    .filter(ItemStack.class::isInstance)
                    .map(ItemStack.class::cast)
                    .toArray(ItemStack[]::new);
            player.getInventory().setContents(contents);
        }

        List<?> armorList = section.getList("armor");
        if (armorList != null) {
            ItemStack[] armor = armorList.stream()
                    .filter(ItemStack.class::isInstance)
                    .map(ItemStack.class::cast)
                    .toArray(ItemStack[]::new);
            player.getInventory().setArmorContents(armor);
        }

        List<?> enderList = section.getList("enderchest");
        if (enderList != null) {
            ItemStack[] ender = enderList.stream()
                    .filter(ItemStack.class::isInstance)
                    .map(ItemStack.class::cast)
                    .toArray(ItemStack[]::new);
            player.getEnderChest().setContents(ender);
        }

        String worldName = section.getString("location.world");
        if (worldName != null) {
            World world = Bukkit.getWorld(worldName);
            if (world != null) {
                double x = section.getDouble("location.x");
                double y = section.getDouble("location.y");
                double z = section.getDouble("location.z");
                float yaw = (float) section.getDouble("location.yaw");
                float pitch = (float) section.getDouble("location.pitch");
                player.teleport(new Location(world, x, y, z, yaw, pitch));
            }
        }

        dataConfig.set(base + ".restored", true);
        saveConfigFile();
        getLogger().info("Restored data for player: " + player.getName());
    }

    private void restoreAllOnlinePlayers() {
        for (Player player : Bukkit.getOnlinePlayers()) {
            restorePlayer(player);
        }
    }

    private void saveConfigFile() {
        try {
            dataConfig.save(dataFile);
        } catch (IOException e) {
            getLogger().severe("Failed to save players_backup.yml!");
            e.printStackTrace();
        }
    }

    @Override
    public boolean onCommand(CommandSender sender, Command command, String label, String[] args) {
        if (command.getName().equalsIgnoreCase("saveinv")) {
            saveAllOnlinePlayers();
            sender.sendMessage("§a[Backup] تم حفظ بيانات جميع اللاعبين بنجاح في players_backup.yml!");
            return true;
        }
        return false;
    }

    @EventHandler
    public void onPlayerJoin(PlayerJoinEvent event) {
        restorePlayer(event.getPlayer());
    }

    @EventHandler
    public void onPlayerQuit(PlayerQuitEvent event) {
        savePlayer(event.getPlayer());
    }
}
